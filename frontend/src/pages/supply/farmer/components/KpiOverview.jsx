
import React, { useState, useEffect } from 'react';
import { TrendingUp, Clock, Sprout, AlertTriangle, PackageCheck, Users, Star } from 'lucide-react';
import { fetchAnalyticsOverview, fetchCustomerAnalytics } from '../../../../api/analytics';

const formatLKR = (n) => `LKR ${Number(n || 0).toLocaleString()}`;

// Batch 6 (Frontend Wiring Plan) — dashboard-level widget, wired to
// GET /farmers/analytics/overview (backend Batch 7). "Returning Buyers"
// isn't on the overview payload, so this also calls
// GET /farmers/analytics/customers for repeatBuyerCount/totalCustomers —
// same analytics surface, just a second endpoint.
//
// Dropped from the old mock: per-card percentage-change badges ("+12.5%",
// "-2.4%"). Neither analytics endpoint returns a prior-period comparison
// (getOverview takes no date range at all), so a trend arrow here would be
// invented, not real — the sub-label under each value is now a plain
// description instead of a fabricated delta.
export default function KpiOverview({ onCardClick }) {
  const [overview, setOverview] = useState(null);
  const [customerStats, setCustomerStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchAnalyticsOverview(), fetchCustomerAnalytics()])
      .then(([ov, cust]) => {
        setOverview(ov);
        setCustomerStats(cust);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load your dashboard metrics'))
      .finally(() => setLoading(false));
  }, []);

  const kpis = overview ? [
    {
      id: 'revenue',
      title: 'Total Revenue',
      value: formatLKR(overview.totalRevenue),
      change: 'From delivered orders',
      icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-100/80'
    },
    {
      id: 'pending',
      title: 'Pending Orders',
      value: `${overview.pendingOrdersCount} Orders`,
      change: overview.pendingOrdersCount > 0 ? 'Requires action' : 'All caught up',
      icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100/80'
    },
    {
      id: 'active',
      title: 'Active Products',
      value: `${overview.activeProductCount} Crops`,
      change: `${overview.totalProductCount} listed total`,
      icon: Sprout, color: 'text-teal-600', bg: 'bg-teal-100/80'
    },
    {
      id: 'low_stock',
      title: 'Low Stock Items',
      value: `${overview.lowStockCount} Items`,
      change: overview.lowStockCount > 0 ? 'Re-stock recommended' : 'Stock levels healthy',
      icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-100/80'
    },
    {
      id: 'deliveries',
      title: 'Completed Deliveries',
      value: `${overview.totalOrders} Orders`,
      change: `Avg ${formatLKR(overview.averageOrderValue)} / order`,
      icon: PackageCheck, color: 'text-blue-600', bg: 'bg-blue-100/80'
    },
    {
      id: 'customers',
      title: 'Returning Buyers',
      value: customerStats ? `${customerStats.repeatBuyerCount} Buyers` : '—',
      change: customerStats
        ? `${customerStats.totalCustomers} customers total`
        : '—',
      icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-100/80'
    },
    {
      id: 'rating',
      title: 'Average Rating',
      value: `${overview.averageRating.toFixed(1)} / 5.0`,
      change: 'Across all products',
      icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-100/80'
    }
  ] : [];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="bg-white/90 rounded-2xl p-4 border border-slate-200/80 shadow-sm h-28 animate-pulse" />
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.id}
            onClick={() => onCardClick && onCardClick(kpi.id)}
            className="group cursor-pointer bg-white/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{kpi.title}</span>
              <div className={`p-2 rounded-xl ${kpi.bg} transition-transform group-hover:scale-110`}>
                <Icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-black text-slate-800 tracking-tight">{kpi.value}</div>
              <div className="text-[11px] font-semibold mt-1 text-slate-500">
                {kpi.change}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
