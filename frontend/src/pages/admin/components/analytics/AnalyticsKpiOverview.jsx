import React from 'react';
import { DollarSign, TrendingUp, Users, Sprout } from 'lucide-react';
import { formatLKR, revenueTrend, userGrowthTrend } from '../../../../data/adminMockData';

export default function AnalyticsKpiOverview() {
  const lastRevenue = revenueTrend[revenueTrend.length - 1].revenue;
  const prevRevenue = revenueTrend[revenueTrend.length - 2].revenue;
  const growthPct = (((lastRevenue - prevRevenue) / prevRevenue) * 100).toFixed(1);
  const lastGrowth = userGrowthTrend[userGrowthTrend.length - 1];

  const kpis = [
    { label: 'Revenue (This Month)', value: formatLKR(lastRevenue), icon: DollarSign, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'MoM Growth', value: `${growthPct > 0 ? '+' : ''}${growthPct}%`, icon: TrendingUp, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'Total Customers', value: lastGrowth.customers.toLocaleString(), icon: Users, color: 'text-violet-700', bg: 'bg-violet-100' },
    { label: 'Total Farmers', value: lastGrowth.farmers.toLocaleString(), icon: Sprout, color: 'text-amber-700', bg: 'bg-amber-100' },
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
