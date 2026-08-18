import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchAdminRevenueTrend } from '../../../api/admin';

// Batch 10 (Admin Dashboard Home) / step 2. The mock version had a
// Week/Month/Year toggle backed by three hand-written datasets — dropped,
// not faked: adminAnalyticsService.getRevenueTrend only aggregates by
// calendar month (same grouping AnalyticsHub's RevenueAnalyticsChart
// already renders), there's no day- or week-level breakdown anywhere in
// the backend to back a "Week" or "Month" tab with real numbers. This
// widget reuses that same monthly endpoint directly instead, same
// reasoning Delivery's DeliveryKpiOverview dropped cards with no real
// backend source rather than leaving fabricated toggle data in place.
//
// 'YYYY-MM' -> 'Aug' for the chart's X axis — same helper
// RevenueAnalyticsChart.jsx and UserGrowthChart.jsx already use.
const monthLabel = (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });

export default function RevenueTrendWidget() {
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchAdminRevenueTrend()
      .then((data) => { if (!cancelled) setTrend(data.map((d) => ({ ...d, month: monthLabel(d.month) }))); })
      .catch((err) => { if (!cancelled) setError(err.response?.data?.message || 'Failed to load revenue trend'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Platform Revenue Trend</h3>
        <p className="text-xs text-slate-500">GMV (LKR) across the marketplace, by month</p>
      </div>

      <div className="h-64 w-full pt-2">
        {loading ? (
          <div className="h-full w-full animate-pulse bg-slate-100 rounded-xl" />
        ) : error ? (
          <div className="h-full flex items-center justify-center text-sm text-rose-600">{error}</div>
        ) : trend.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">No revenue data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPlatformRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#DC2626" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#DC2626" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1A1A2E', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#DC2626" strokeWidth={3} fillOpacity={1} fill="url(#colorPlatformRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
