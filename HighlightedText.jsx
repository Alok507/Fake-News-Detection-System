import React from 'react';

const ScanLoader = ({ label = 'Scanning content for patterns…' }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-10">
      <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-signal/40 bg-base-900">
        <div className="absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-signal/70 to-transparent animate-scan" />
        <div className="absolute inset-0 grid grid-cols-4 grid-rows-4">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="border border-base-700/40" />
          ))}
        </div>
      </div>
      <p className="label-text animate-pulse">{label}</p>
    </div>
  );
};

export default ScanLoader;
