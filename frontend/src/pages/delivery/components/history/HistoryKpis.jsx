import React from 'react';
import { PackageCheck, Wallet, Star } from 'lucide-react';

export default function HistoryKpis({ history = [] }) {
  const totalDeliveries = history.length;
  const totalEarnings = history.reduce((sum, h) => sum + h.earnings, 0);
  const ratedDeliveries = history.filter((h) => h.customerRating != null);
  const avgRating = ratedDeliveries.length
    ? (ratedDeliveries.reduce((sum, h) => sum + h.customerRating, 0) / ratedDeliveries.length).toFixed(1)
    : '0.0';

  const kpis = [
    { label: 'Completed Deliveries', value: totalDeliveries, icon: PackageCheck, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'Total Earnings', value: `LKR ${totalEarnings.toLocaleString()}`, icon: Wallet, color: 'text-teal-700', bg: 'bg-teal-100' },
    { label: 'Average Rating', value: avgRating, icon: Star, color: 'text-amber-700', bg: 'bg-amber-100' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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