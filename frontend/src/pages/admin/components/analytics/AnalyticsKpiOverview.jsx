import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Users, Sprout } from 'lucide-react';
import { fetchAdminAnalyticsOverview } from '../../../../api/admin';
import { formatLKR } from '../../../../data/adminMockData';

// Batch 9 Part 1 — wired to GET /api/admin/analytics/overview. formatLKR is
// still imported from adminMockData.js: it's a pure currency-formatting
// helper with no mock data in it, same reasoning other wired components in
// this codebase keep pulling shared formatters from that file.
export default function AnalyticsKpiOverview() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminAnalyticsOverview()
      .then((data) => { if (!cancelled) setOverview(data); })
      .catch((err) => { if (!cancelled) setError(err?.response?.data?.message || 'Failed to load analytics overview'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-pulse">{[0, 1, 2, 3].map((i) => <div key={i} className="h-16 bg-white/60 rounded-2xl border border-slate-200/80" />)}</div>;
  }
  if (error) {
    return <div className="bg-white/90 p-4 rounded-2xl border border-rose-200 text-sm text-rose-600">{error}</div>;
  }

  const growthPct = overview.momGrowthPct;
  const growthLabel = growthPct === null || growthPct === undefined ? '—' : `${growthPct > 0 ? '+' : ''}${growthPct.toFixed(1)}%`;

  const kpis = [
    { label: 'Revenue (This Month)', value: formatLKR(overview.revenueThisMonth), icon: DollarSign, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'MoM Growth', value: growthLabel, icon: TrendingUp, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'Total Customers', value: overview.totalCustomers.toLocaleString(), icon: Users, color: 'text-violet-700', bg: 'bg-violet-100' },
    { label: 'Total Farmers', value: overview.totalFarmers.toLocaleString(), icon: Sprout, color: 'text-amber-700', bg: 'bg-amber-100' },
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
