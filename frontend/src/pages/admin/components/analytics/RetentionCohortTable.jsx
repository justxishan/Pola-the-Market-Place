import React, { useEffect, useState } from 'react';
import { fetchAdminRetentionCohorts } from '../../../../api/admin';

const cellShade = (value) => {
  if (value >= 90) return 'bg-emerald-600 text-white';
  if (value >= 70) return 'bg-emerald-300 text-emerald-900';
  if (value >= 50) return 'bg-amber-200 text-amber-900';
  return 'bg-rose-200 text-rose-900';
};

export default function RetentionCohortTable() {
  const [cohorts, setCohorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminRetentionCohorts()
      .then((data) => { if (!cancelled) setCohorts(data); })
      .catch((err) => { if (!cancelled) setError(err?.response?.data?.message || 'Failed to load retention cohorts'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3">
        <h3 className="text-base font-bold text-slate-800">Customer Retention Cohorts</h3>
        <p className="text-xs text-slate-500">% of customers who ordered, by month since signup</p>
      </div>
      {loading ? (
        <div className="p-5 space-y-2 animate-pulse">{[0, 1, 2].map((i) => <div key={i} className="h-8 bg-slate-100 rounded-lg" />)}</div>
      ) : error ? (
        <div className="p-5 text-sm text-rose-600">{error}</div>
      ) : cohorts.length === 0 ? (
        <div className="p-5 text-sm text-slate-400">No customer signups yet</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider border-y border-slate-100 bg-slate-50/60">
                <th className="px-5 py-2.5">Cohort</th>
                <th className="px-5 py-2.5">Month 1</th>
                <th className="px-5 py-2.5">Month 2</th>
                <th className="px-5 py-2.5">Month 3</th>
              </tr>
            </thead>
            <tbody>
              {cohorts.map((c) => (
                <tr key={c.cohort} className="border-b border-slate-100 last:border-0">
                  <td className="px-5 py-3 font-semibold text-slate-800">{c.cohort}</td>
                  <td className="px-5 py-3"><span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${cellShade(c.month1)}`}>{c.month1}%</span></td>
                  <td className="px-5 py-3"><span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${cellShade(c.month2)}`}>{c.month2}%</span></td>
                  <td className="px-5 py-3"><span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${cellShade(c.month3)}`}>{c.month3}%</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
