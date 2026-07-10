const History = require('../models/History');
const User = require('../models/User');

// @desc    Get logged-in user's search history
// @route   GET /api/history
// @access  Private
const getHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      History.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      History.countDocuments({ user: req.user._id }),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a single history entry
// @route   DELETE /api/history/:id
// @access  Private
const deleteHistoryItem = async (req, res, next) => {
  try {
    const item = await History.findOne({ _id: req.params.id, user: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'History item not found' });
    }
    await item.deleteOne();
    res.json({ success: true, message: 'History item deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: get system usage stats
// @route   GET /api/history/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalAnalyses, fakeCount, realCount] = await Promise.all([
      User.countDocuments(),
      History.countDocuments(),
      History.countDocuments({ prediction: 'FAKE' }),
      History.countDocuments({ prediction: 'REAL' }),
    ]);

    const recent = await History.find().sort({ createdAt: -1 }).limit(20).populate('user', 'name email');

    res.json({
      success: true,
      data: { totalUsers, totalAnalyses, fakeCount, realCount, recent },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHistory, deleteHistoryItem, getAdminStats };
