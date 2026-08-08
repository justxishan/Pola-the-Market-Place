import React from 'react';
import { Package, CheckCircle2, Ban, Flag } from 'lucide-react';

export default function ProductOversightKpis({ products = [] }) {
  const kpis = [
    { label: 'Total Products', value: products.length, icon: Package, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'Active', value: products.filter(p => p.status === 'Active').length, icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'Removed', value: products.filter(p => p.status === 'Removed').length, icon: Ban, color: 'text-rose-700', bg: 'bg-rose-100' },
    { label: 'Flagged', value: products.filter(p => p.flagged).length, icon: Flag, color: 'text-amber-700', bg: 'bg-amber-100' },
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
            <div className={`p-2 rounded-xl ${kpi.bg} ${kpi.color}`}><Icon size={16} /></div>
          </div>
        );
      })}
    </div>
  );
}