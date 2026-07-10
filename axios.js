import React from 'react';

const HighlightedText = ({ text, suspiciousWords = [] }) => {
  if (!suspiciousWords.length) {
    return <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">{text}</p>;
  }

  const pattern = new RegExp(`\\b(${suspiciousWords.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');
  const parts = text.split(pattern);

  return (
    <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
      {parts.map((part, i) =>
        suspiciousWords.some((w) => w.toLowerCase() === part.toLowerCase()) ? (
          <mark
            key={i}
            className="rounded bg-alert/20 px-1 py-0.5 text-alert font-medium ring-1 ring-alert/40"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </p>
  );
};

export default HighlightedText;
