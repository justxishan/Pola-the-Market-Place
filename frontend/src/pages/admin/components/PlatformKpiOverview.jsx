import React, { useEffect, useState } from 'react';
import { Users, BadgeCheck, ShoppingCart, AlertTriangle, TrendingUp, Store, RefreshCcw } from 'lucide-react';
import { fetchAdminAnalyticsOverview, getPendingFarmers, listUsers, listOrders, listDisputes } from '../../../api/admin';
import { formatLKR } from '../../../data/adminMockData';

// Batch 10 (Admin Dashboard Home) / step 2. The mock version had seven
// hardcoded cards; all seven survive here because each one turned out to
// have a real backend source once wired — no card needed to be dropped,
// unlike Delivery's own KpiOverview batch.
//
//   - Total Users / Pending Verifications / Total Orders — each just needs
//     that list endpoint's `total` field, so every fetch below uses
//     `limit: 1` to keep the payload tiny; the count is computed
//     server-side by Model.countDocuments() independently of the page
//     size (see adminService.js's list* functions), so a limit of 1 still
//     returns the true total.
//   - Active Farmers / Platform GMV (This Month) — reused directly from
//     GET /api/admin/analytics/overview (adminAnalyticsService.getOverview),
//     the same endpoint AnalyticsKpiOverview already renders, so this
//     strip can never drift from the Analytics page's own numbers.
//   - Open Disputes / Refunds Granted — there's no dedicated "how many
//     disputes are open" or "how many refunds were granted" count
//     endpoint, so this fetches a page of disputes (unfiltered, limit 50 —
//     same page-then-filter-client-side pattern OrderOversightHub.jsx
//     already uses) and derives both numbers from the returned items.
//     "Refund Requests" from the old mock is relabeled "Refunds Granted":
//     per Dispute.js's ADR, a refund here is the OUTCOME of resolving a
//     dispute (refundAmount > 0), not a separate pending-approval queue —
//     so this card reports what actually happened, not a queue that
//     doesn't exist in this data model.
export default function PlatformKpiOverview({ onCardClick }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAdminAnalyticsOverview(),
      getPendingFarmers({ limit: 1 }),
      listUsers({ limit: 1 }),
      listOrders({ limit: 1 }),
      listDisputes({ limit: 50 }),
    ])
      .then(([overview, pendingFarmers, users, orders, disputes]) => {
        if (cancelled) return;
        setData({ overview, pendingFarmers, users, orders, disputes: disputes.items });
      })
      .catch((err) => { if (!cancelled) setError(err.response?.data?.message || 'Could not load platform metrics'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="bg-white/90 rounded-2xl p-4 border border-slate-200/80 shadow-sm h-24 animate-pulse" />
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

  const { overview, pendingFarmers, users, orders, disputes } = data;
  const openDisputes = disputes.filter((d) => d.status === 'Open' || d.status === 'UnderReview').length;
  const refundsGranted = disputes.filter((d) => d.refundAmount > 0).length;

  const kpis = [
    { id: 'users', title: "Total Users", value: users.total.toLocaleString(), change: 'Across all roles', icon: Users, color: "text-blue-600", bg: "bg-blue-100/80" },
    { id: 'farmers', title: "Total Farmers", value: overview.totalFarmers.toLocaleString(), change: `${pendingFarmers.total} pending review`, icon: Store, color: "text-emerald-600", bg: "bg-emerald-100/80" },
    { id: 'verification', title: "Pending Verifications", value: pendingFarmers.total.toLocaleString(), change: pendingFarmers.total > 0 ? "Action required" : "All caught up", icon: BadgeCheck, color: "text-amber-600", bg: "bg-amber-100/80" },
    { id: 'orders', title: "Total Orders", value: orders.total.toLocaleString(), change: "Platform-wide", icon: ShoppingCart, color: "text-indigo-600", bg: "bg-indigo-100/80" },
    { id: 'gmv', title: "Platform GMV (This Month)", value: formatLKR(overview.revenueThisMonth), change: overview.momGrowthPct === null ? '—' : `${overview.momGrowthPct > 0 ? '+' : ''}${overview.momGrowthPct.toFixed(1)}% MoM`, icon: TrendingUp, color: "text-teal-600", bg: "bg-teal-100/80" },
    { id: 'disputes', title: "Open Disputes", value: openDisputes.toLocaleString(), change: openDisputes > 0 ? "Needs resolution" : "None open", icon: AlertTriangle, color: "text-rose-600", bg: "bg-rose-100/80" },
    { id: 'refunds', title: "Refunds Granted", value: refundsGranted.toLocaleString(), change: "From resolved disputes", icon: RefreshCcw, color: "text-purple-600", bg: "bg-purple-100/80" },
  ];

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
