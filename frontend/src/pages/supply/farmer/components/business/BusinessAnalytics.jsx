
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchSalesAnalytics, fetchProductAnalytics } from '../../../../../api/analytics';

const formatLKR = (n) => `LKR ${Number(n || 0).toLocaleString()}`;
const toDateInput = (d) => d.toISOString().slice(0, 10);

// Batch 6 (Frontend Wiring Plan) — wired to GET /farmers/analytics/sales
// and GET /farmers/analytics/products (backend Batch 7), last 30 days.
//
// The old "Gross Revenue vs Dispatched Value" chart plotted two series
// (listed value vs hub-verified dispatched value) — the backend only
// tracks revenue on Delivered orders, with no separate "listed" vs
// "dispatched" distinction, so that's now a single real revenue line.
//
// The old "Top Performing Crop Categories" panel doesn't have a backend
// counterpart either — there's no category-level revenue aggregation,
// only per-product. Replaced with "Top Products by Revenue" (topByRevenue
// from the product-analytics endpoint) rather than faking a category
// breakdown the API can't produce.
export function BusinessAnalytics({ refreshKey }) {
  const [daily, setDaily] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 30);
    const range = { from: toDateInput(from), to: toDateInput(to) };

    Promise.all([
      fetchSalesAnalytics(range),
      fetchProductAnalytics({ ...range, limit: 4 })
    ])
      .then(([sales, products]) => {
        setDaily(sales.daily || []);
        setTopProducts(products.topByRevenue || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load business analytics'))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const maxRevenue = Math.max(1, ...topProducts.map((p) => p.revenue));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in slide-in-from-bottom-2 duration-300">
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">Revenue Trend (Last 30 Days)</h3>
          <p className="text-[11px] text-slate-500 mt-1">Daily revenue from delivered orders</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        <div className="h-64 w-full">
          {loading ? (
            <div className="h-full w-full flex items-center justify-center text-xs text-slate-400">Loading…</div>
          ) : daily.length === 0 ? (
            <div className="h-full w-full flex items-center justify-center text-xs text-slate-400">
              No delivered orders in the last 30 days.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily.map((d) => ({ day: d.date, revenue: d.revenue }))} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00875A" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00875A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(val) => `LKR ${val/1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(val) => [formatLKR(val), 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#00875A" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" name="Revenue" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">Top Products by Revenue</h3>
          <p className="text-[11px] text-slate-500 mt-1">Highest earners over the last 30 days</p>
        </div>

        <div className="space-y-4 pt-2">
          {loading ? (
            <p className="text-xs text-slate-400 text-center py-4">Loading…</p>
          ) : topProducts.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">No delivered sales in this period.</p>
          ) : (
            topProducts.map((p) => (
              <div key={p.productId}>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>{p.productName}</span>
                  <span>{formatLKR(p.revenue)}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-[#00875A] h-2.5 rounded-full" style={{ width: `${(p.revenue / maxRevenue) * 100}%` }}></div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default BusinessAnalytics;
