import React from 'react';
import { Users, UserPlus, Repeat, Zap, Star, ShieldCheck, Wallet } from 'lucide-react';

export default function CustomerKpis({ customers = [] }) {
  const total = customers.length;
  const newCount = customers.filter(c => c.segment === 'New Customers').length;
  const returningCount = customers.filter(c => c.totalOrders > 1).length;
  const activeCount = customers.filter(c => c.status === 'Active').length;
  const avgRating = (customers.reduce((acc, c) => acc + (c.rating || 0), 0) / (total || 1)).toFixed(1);
  const totalLtv = customers.reduce((acc, c) => acc + (c.totalSpent || 0), 0);
  const retentionRate = total > 0 ? ((returningCount / total) * 100).toFixed(1) : 0;

  const kpis = [
    { label: 'Total Customers', value: total, sub: 'Registered buyers', icon: Users, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'New Buyers', value: newCount, sub: 'This month', icon: UserPlus, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'Returning', value: returningCount, sub: `${retentionRate}% retention`, icon: Repeat, color: 'text-indigo-700', bg: 'bg-indigo-100' },
    { label: 'Active Status', value: activeCount, sub: 'Ordered in 30 days', icon: Zap, color: 'text-teal-700', bg: 'bg-teal-100' },
    { label: 'Avg Rating', value: `${avgRating} ★`, sub: 'Customer feedback', icon: Star, color: 'text-amber-700', bg: 'bg-amber-100' },
    { label: 'Retention Rate', value: `${retentionRate}%`, sub: 'Repeat purchasers', icon: ShieldCheck, color: 'text-purple-700', bg: 'bg-purple-100' },
    { label: 'Total LTV Revenue', value: `LKR ${(totalLtv / 1000).toFixed(0)}k`, sub: 'Lifetime volume', icon: Wallet, color: 'text-emerald-800', bg: 'bg-emerald-200' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div key={idx} className="bg-white/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{kpi.label}</span>
              <div className={`p-1.5 rounded-lg ${kpi.bg} ${kpi.color}`}>
                <Icon size={14} />
              </div>
            </div>
            <div className="mt-2">
              <span className="text-base font-black text-slate-800 tracking-tight block">{kpi.value}</span>
              <span className="text-[10px] text-slate-400 font-medium">{kpi.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}