import React from 'react';
import { AlertTriangle, Clock, CheckCircle2, ListChecks } from 'lucide-react';

export default function IssueKpis({ issues = [] }) {
  const total = issues.length;
  const underReview = issues.filter((i) => i.status === 'Under Review').length;
  const resolved = issues.filter((i) => i.status === 'Resolved').length;
  const thisMonth = issues.filter((i) => {
    const d = new Date(i.reportedDate);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const kpis = [
    { label: 'Total Reported', value: total, icon: ListChecks, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'Under Review', value: underReview, icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' },
    { label: 'Resolved', value: resolved, icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'Reported This Month', value: thisMonth, icon: AlertTriangle, color: 'text-rose-700', bg: 'bg-rose-100' },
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
