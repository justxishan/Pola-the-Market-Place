
import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Package, Users, ShoppingBag, HelpCircle, Star } from 'lucide-react';
import { fetchAnalyticsOverview } from '../../../../../api/analytics';

const formatLKR = (n) => `LKR ${Number(n || 0).toLocaleString()}`;

// Batch 6 (Frontend Wiring Plan) — wired to GET /farmers/analytics/overview
// (backend Batch 7). Dropped from the old mock: "Net Profit" (nothing in
// the backend models fees/costs, so there's no profit figure to compute —
// only gross revenue) and "Pending Payouts" (no payout backend yet, see
// BusinessPayouts.jsx). "Returning Buyers %" is also dropped here rather
// than pulled in from a second endpoint — it already has a real home in
// KpiOverview.jsx; duplicating the call here just to fill a 6th card isn't
// worth it. Every trend badge ("+14.2%" etc.) is gone too: getOverview
// takes no date range, so there's no prior-period figure to diff against.
export function BusinessOverview({ refreshKey }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchAnalyticsOverview()
      .then(setOverview)
      .catch((err) => setError(err.response?.data?.message || 'Could not load business overview'))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const kpis = overview ? [
    { title: 'Total Revenue', value: formatLKR(overview.totalRevenue), icon: DollarSign, sub: 'From delivered orders' },
    { title: 'Orders Delivered', value: `${overview.totalOrders}`, icon: ShoppingBag, sub: `${overview.pendingOrdersCount} pending` },
    { title: 'Avg Order Value', value: formatLKR(overview.averageOrderValue), icon: Package, sub: 'Per delivered order' },
    { title: 'Active Products', value: `${overview.activeProductCount}`, icon: TrendingUp, sub: `${overview.totalProductCount} listed total` },
    { title: 'Low Stock Items', value: `${overview.lowStockCount}`, icon: Users, sub: overview.lowStockCount > 0 ? 'Re-stock recommended' : 'Stock levels healthy' },
    { title: 'Average Rating', value: `${overview.averageRating.toFixed(1)} / 5.0`, icon: Star, sub: 'Across all products' },
  ] : [];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white/90 rounded-2xl p-5 border border-slate-200/80 shadow-sm h-32 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon || HelpCircle;
          return (
            <div key={idx} className="bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition duration-300 group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2.5 bg-slate-50 rounded-xl group-hover:bg-emerald-50 transition">
                  <Icon size={18} className="text-slate-600 group-hover:text-emerald-700" />
                </div>
              </div>
              <div>
                <h3 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">{kpi.title}</h3>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-slate-800 tracking-tight">{kpi.value}</span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium mt-1">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BusinessOverview;
