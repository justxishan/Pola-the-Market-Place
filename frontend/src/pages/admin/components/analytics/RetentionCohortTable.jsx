import React from 'react';
import { retentionCohorts } from '../../../../data/adminMockData';

const cellShade = (value) => {
  if (value >= 90) return 'bg-emerald-600 text-white';
  if (value >= 70) return 'bg-emerald-300 text-emerald-900';
  if (value >= 50) return 'bg-amber-200 text-amber-900';
  return 'bg-rose-200 text-rose-900';
};

export default function RetentionCohortTable() {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3">
        <h3 className="text-base font-bold text-slate-800">Customer Retention Cohorts</h3>
        <p className="text-xs text-slate-500">% of customers still active by month since signup</p>
      </div>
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
            {retentionCohorts.map((c, idx) => (
              <tr key={idx} className="border-b border-slate-100 last:border-0">
                <td className="px-5 py-3 font-semibold text-slate-800">{c.cohort}</td>
                <td className="px-5 py-3"><span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${cellShade(c.month1)}`}>{c.month1}%</span></td>
                <td className="px-5 py-3"><span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${cellShade(c.month2)}`}>{c.month2}%</span></td>
                <td className="px-5 py-3"><span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${cellShade(c.month3)}`}>{c.month3}%</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
