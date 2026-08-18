import React, { useState, useEffect, useMemo } from 'react';
import { Package, CheckCircle2, Clock, Wallet, TrendingUp, Star } from 'lucide-react';
import { getMyProfile, getAssignedDeliveries, getDeliveryHistory } from '../../../api/delivery';

const formatLKR = (n) => `LKR ${Number(n || 0).toLocaleString()}`;

// Batch 4 (Delivery Dashboard Home) / step 2. The mock version had seven
// hardcoded cards, two of which have no real backend source and are
// dropped rather than faked, same reasoning Farmer's KpiOverview.jsx
// applied to its percentage-change badges:
//   - "Distance Today" — no geocoding/routing service exists in this plan
//     (same gap noted in AssignedDeliveries.jsx's toDeliveryUiShape).
//   - "On-Time Rate" — no due-time/SLA field exists on Order anywhere, so
//     there's nothing to compare a completion time against.
//
// The remaining five cards are all derived from real endpoints:
//   - Completed Today / Earnings Today — filtered client-side from
//     getDeliveryHistory's `completedDate`, same rolling-window approach
//     PerformanceRatingWidget.jsx already uses for its chart.
//   - Pending Pickup / Active Queue — from getAssignedDeliveries (the same
//     call AssignedDeliveriesWidget makes), split by deliveryStatus.
//   - Rating — from getMyProfile's averageRating/ratingCount.
export default function DeliveryKpiOverview({ onCardClick }) {
  const [profile, setProfile] = useState(null);
  const [assigned, setAssigned] = useState([]);
  const [history, setHistory] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      getMyProfile(),
      getAssignedDeliveries(),
      getDeliveryHistory({ page: 1, limit: 200 })
    ])
      .then(([profileResult, assignedResult, historyResult]) => {
        setProfile(profileResult);
        setAssigned(Array.isArray(assignedResult) ? assignedResult : assignedResult.items || []);
        setHistory(historyResult);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load your dashboard metrics'))
      .finally(() => setLoading(false));
  }, []);

  const kpis = useMemo(() => {
    if (!profile) return [];

    const today = new Date().toDateString();
    const completedToday = history.items.filter((h) => new Date(h.completedDate).toDateString() === today);
    const earningsToday = completedToday.reduce((sum, h) => sum + (h.earnings || 0), 0);
    const pendingPickup = assigned.filter((o) => o.deliveryStatus === 'Assigned').length;

    return [
      {
        id: 'completed_today', title: 'Completed Today', value: `${completedToday.length}`,
        change: 'Delivered so far today', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-100/80'
      },
      {
        id: 'pending', title: 'Pending Pickup', value: `${pendingPickup}`,
        change: pendingPickup > 0 ? 'Awaiting pickup' : 'None waiting', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100/80'
      },
      {
        id: 'active', title: 'Active Queue', value: `${assigned.length}`,
        change: 'Assigned, picked up or in transit', icon: Package, color: 'text-blue-600', bg: 'bg-blue-100/80'
      },
      {
        id: 'earnings', title: 'Earnings Today', value: formatLKR(earningsToday),
        change: 'From today\'s completed drops', icon: Wallet, color: 'text-teal-600', bg: 'bg-teal-100/80'
      },
      {
        id: 'total', title: 'All-Time Deliveries', value: `${history.total}`,
        change: 'Delivered or failed, lifetime', icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-100/80'
      },
      {
        id: 'rating', title: 'Rating', value: profile.averageRating.toFixed(1),
        change: `${profile.ratingCount} ${profile.ratingCount === 1 ? 'review' : 'reviews'}`, icon: Star, color: 'text-amber-600', bg: 'bg-amber-100/80'
      },
    ];
  }, [profile, assigned, history]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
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
