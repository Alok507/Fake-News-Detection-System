import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const StatCard = ({ label, value, accent }) => (
  <div className="card p-6">
    <p className="label-text">{label}</p>
    <p className={`mt-2 font-display text-3xl font-bold ${accent || 'text-white'}`}>{value}</p>
  </div>
);

const Admin = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/history/admin/stats')
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load admin stats'));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl font-bold text-white mb-1">Admin panel</h1>
      <p className="text-slate-400 mb-8">System-wide usage across all Veritas users.</p>

      {error && <p className="text-alert text-sm mb-4">{error}</p>}

      {stats && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total users" value={stats.totalUsers} />
            <StatCard label="Total analyses" value={stats.totalAnalyses} />
            <StatCard label="Flagged fake" value={stats.fakeCount} accent="text-alert" />
            <StatCard label="Verified real" value={stats.realCount} accent="text-verified" />
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-4">Recent activity</h2>
            <div className="space-y-3">
              {stats.recent.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-base-600/60 bg-base-900/40 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-200 truncate">{item.inputContent}</p>
                    <p className="text-xs text-slate-500 font-mono mt-1">
                      {item.user?.name} ({item.user?.email}) · {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold px-2 py-1 rounded-md border shrink-0 ${
                      item.prediction === 'FAKE'
                        ? 'bg-alert/15 text-alert border-alert/40'
                        : 'bg-verified/15 text-verified border-verified/40'
                    }`}
                  >
                    {item.prediction} · {item.confidence}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Admin;
