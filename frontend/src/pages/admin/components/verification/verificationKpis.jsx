
import React from 'react';
import { Clock, Hourglass } from 'lucide-react';

// Admin Portal Batch 5 — no analytics endpoint exists yet (that's Batch 9),
// so this only shows numbers derivable from the queue itself. The mock
// version's "Approved This Week" / "Rejected This Week" / "Avg. Review
// Time" cards are dropped rather than left showing static/fabricated
// values — same "don't invent data" rule every other portal's dashboard-
// glue batch has followed.
export default function VerificationKpis({ queue = [] }) {
  const pending = queue.length;

  const oldestWaitingDays = queue.reduce((max, f) => {
    if (!f.createdAt) return max;
    const days = Math.floor((Date.now() - new Date(f.createdAt).getTime()) / 86400000);
    return Math.max(max, days);
  }, 0);

  const kpis = [
    { label: 'Pending Review', value: pending, icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' },
    {
      label: 'Oldest Waiting',
      value: pending === 0 ? '—' : `${oldestWaitingDays} day${oldestWaitingDays === 1 ? '' : 's'}`,
      icon: Hourglass, color: 'text-blue-700', bg: 'bg-blue-100'
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div key={idx} className="bg-white/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">{kpi.label}</span>
              <span className="text-lg font-black text-slate-800">{kpi.value}</span>
            </div>
            <div className={`p-2 rounded-xl ${kpi.bg} ${kpi.color}`}>
              <Icon size={16} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
