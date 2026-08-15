
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Coins, Clock, PackageCheck } from 'lucide-react';
import { fetchSalesAnalytics, fetchAnalyticsOverview } from '../../../../../api/analytics';

const formatLKR = (n) => `LKR ${Number(n || 0).toLocaleString()}`;
const toDateInput = (d) => d.toISOString().slice(0, 10);

// Batch 6 (Frontend Wiring Plan) — wired to GET /farmers/analytics/sales
// (last 7 days, daily revenue) and GET /farmers/analytics/overview
// (backend Batch 7). "Completion Rate" and "Cancellation Rate" are dropped
// — neither analytics endpoint returns full per-status order counts (sales
// analytics only covers Delivered orders; overview only has a lumped
// pendingOrdersCount with no Cancelled count), so those two rates can't be
// computed honestly without a backend change this batch doesn't make.
// "Delivery Performance" (a logistics SLA metric) is dropped for the same
// reason — no delivery-tracking data exists yet. Replaced with two real
// figures: revenue for the period and pending orders right now.
export default function OrderAnalyticsSection() {
  const [daily, setDaily] = useState([]);
  const [totals, setTotals] = useState({ totalRevenue: 0, totalOrders: 0 });
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 7);
    const range = { from: toDateInput(from), to: toDateInput(to) };

    Promise.all([fetchSalesAnalytics(range), fetchAnalyticsOverview()])
      .then(([sales, overview]) => {
        setDaily(sales.daily || []);
        setTotals({ totalRevenue: sales.totalRevenue, totalOrders: sales.totalOrders });
        setPendingOrdersCount(overview.pendingOrdersCount);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load order analytics'))
      .finally(() => setLoading(false));
  }, []);

  const avgOrderValue = totals.totalOrders > 0 ? totals.totalRevenue / totals.totalOrders : 0;

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Order Performance Analytics</h3>
          <p className="text-xs text-slate-500">Daily revenue volume from delivered orders (last 7 days)</p>
        </div>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
          Live Sync Active
        </span>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Trend Chart */}
        <div className="lg:col-span-2 h-52">
          {loading ? (
            <div className="h-full w-full flex items-center justify-center text-xs text-slate-400">Loading…</div>
          ) : daily.length === 0 ? (
            <div className="h-full w-full flex items-center justify-center text-xs text-slate-400">
              No delivered orders in the last 7 days.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily.map((d) => ({ day: d.date, total: d.revenue }))} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="orderAnalyticsRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00875A" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00875A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#002E23', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                  formatter={(val) => [formatLKR(val), 'Daily Volume']}
                />
                <Area type="monotone" dataKey="total" stroke="#00875A" strokeWidth={2.5} fillOpacity={1} fill="url(#orderAnalyticsRev)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Analytics KPIs */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-slate-400 font-bold uppercase flex items-center gap-1 text-[10px]">
              <TrendingUp size={12} className="text-emerald-600" /> Revenue (7d)
            </span>
            <span className="text-lg font-black text-slate-800 block">{formatLKR(totals.totalRevenue)}</span>
            <span className="text-[10px] text-slate-500 font-medium">{totals.totalOrders} delivered</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-slate-400 font-bold uppercase flex items-center gap-1 text-[10px]">
              <Clock size={12} className="text-amber-600" /> Pending Now
            </span>
            <span className="text-lg font-black text-slate-800 block">{pendingOrdersCount}</span>
            <span className="text-[10px] text-slate-500 font-medium">Needs action</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-slate-400 font-bold uppercase flex items-center gap-1 text-[10px]">
              <Coins size={12} className="text-amber-600" /> Avg Order Value
            </span>
            <span className="text-lg font-black text-slate-800 block">{formatLKR(avgOrderValue)}</span>
            <span className="text-[10px] text-slate-500 font-medium">Last 7 days</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-slate-400 font-bold uppercase flex items-center gap-1 text-[10px]">
              <PackageCheck size={12} className="text-indigo-600" /> Delivered (7d)
            </span>
            <span className="text-lg font-black text-slate-800 block">{totals.totalOrders}</span>
            <span className="text-[10px] text-slate-500 font-medium">Orders fulfilled</span>
          </div>
        </div>
      </div>
    </div>
  );
}
