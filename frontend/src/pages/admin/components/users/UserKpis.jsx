import React from 'react';
import { Users, UserCheck, UserX, Clock } from 'lucide-react';

export default function UserKpis({ users = [] }) {
  const total = users.length;
  const active = users.filter(u => u.status === 'Active').length;
  const pending = users.filter(u => u.status === 'Pending').length;
  const suspended = users.filter(u => u.status === 'Suspended').length;

  const kpis = [
    { label: 'Total in Tab', value: total, icon: Users, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'Active', value: active, icon: UserCheck, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'Pending', value: pending, icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' },
    { label: 'Suspended', value: suspended, icon: UserX, color: 'text-rose-700', bg: 'bg-rose-100' },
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
