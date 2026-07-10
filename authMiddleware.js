const axios = require('axios');
const History = require('../models/History');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

// Very small helper to pull readable text out of a raw HTML page
// (kept dependency-free; for production swap in `@extractus/article-extractor` or similar)
const extractTextFromHtml = (html) => {
  const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const text = withoutScripts.replace(/<[^>]+>/g, ' ');
  return text.replace(/\s+/g, ' ').trim();
};

// @desc    Analyze a piece of news text or a news URL
// @route   POST /api/analyze
// @access  Private
const analyzeNews = async (req, res, next) => {
  try {
    const { text, url } = req.body;

    if (!text && !url) {
      return res.status(400).json({ success: false, message: 'Provide either "text" or "url" to analyze' });
    }

    let contentToAnalyze = text;
    let inputType = 'text';

    if (url) {
      inputType = 'url';
      try {
        const pageResponse = await axios.get(url, { timeout: 8000 });
        contentToAnalyze = extractTextFromHtml(pageResponse.data).slice(0, 8000);
      } catch (fetchErr) {
        return res.status(400).json({ success: false, message: 'Could not fetch content from the provided URL' });
      }
    }

    if (!contentToAnalyze || contentToAnalyze.trim().length < 20) {
      return res.status(400).json({ success: false, message: 'Not enough text content to analyze (minimum 20 characters)' });
    }

    // Call the Python ML microservice
    const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict`, {
      text: contentToAnalyze,
    }, { timeout: 15000 });

    const { prediction, confidence, suspicious_words: suspiciousWords, top_keywords: topKeywords } = mlResponse.data;

    const historyEntry = await History.create({
      user: req.user._id,
      inputType,
      inputContent: contentToAnalyze.slice(0, 2000),
      sourceUrl: url || null,
      prediction,
      confidence,
      suspiciousWords: suspiciousWords || [],
      topKeywords: topKeywords || [],
    });

    res.status(200).json({
      success: true,
      data: {
        id: historyEntry._id,
        prediction,
        confidence,
        suspiciousWords: suspiciousWords || [],
        topKeywords: topKeywords || [],
        createdAt: historyEntry.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ success: false, message: 'ML service is unavailable. Please make sure it is running.' });
    }
    next(error);
  }
};

module.exports = { analyzeNews };
