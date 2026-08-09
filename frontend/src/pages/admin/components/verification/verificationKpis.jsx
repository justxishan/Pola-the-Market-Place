import React from 'react';
import { Clock, CheckCircle2, XCircle, Timer } from 'lucide-react';

export default function VerificationKpis({ queue = [] }) {
  const pending = queue.filter(v => v.status === 'Pending').length;
  const approvedThisWeek = 4; // static — no approved/rejected history tracked in mock data yet
  const rejectedThisWeek = 1;

  const kpis = [
    { label: 'Pending Review', value: pending, icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' },
    { label: 'Approved This Week', value: approvedThisWeek, icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'Rejected This Week', value: rejectedThisWeek, icon: XCircle, color: 'text-rose-700', bg: 'bg-rose-100' },
    { label: 'Avg. Review Time', value: '1.8 days', icon: Timer, color: 'text-blue-700', bg: 'bg-blue-100' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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