import React from 'react';
import { Navigation, Clock, MapPinned, Flag } from 'lucide-react';

export default function RouteSummaryPanel({ summary, completedCount, totalCount }) {
  const stats = [
    { label: 'Start Point', value: summary.startLocation, icon: MapPinned },
    { label: 'Total Distance', value: `${summary.totalDistanceKm} km`, icon: Navigation },
    { label: 'Est. Duration', value: summary.estimatedDuration, icon: Clock },
    { label: 'Stops Progress', value: `${completedCount} / ${totalCount}`, icon: Flag },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className="bg-white/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">{s.label}</span>
              <span className="text-sm font-black text-slate-800">{s.value}</span>
            </div>
            <div className="p-2 rounded-xl bg-blue-100/80 text-blue-600">
              <Icon size={16} />
            </div>
          </div>
        );
      })}
    </div>
  );
}