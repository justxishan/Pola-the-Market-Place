
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchSalesAnalytics } from '../../../../api/analytics';

// Batch 6 (Frontend Wiring Plan) — wired to GET /farmers/analytics/sales
// (backend Batch 7). That endpoint always buckets by calendar day and
// takes an optional { from, to } range — there's no hourly resolution, so
// "Today" will only ever show one point (today's bucket, if it has any
// delivered orders) rather than the 6 AM/9 AM/... curve the old mock
// faked. The date-range filter drives the actual API query (per the plan's
// step 5) instead of slicing an already-fetched dataset client-side.
const RANGE_DAYS = { Today: 0, Week: 7, Month: 30, Year: 365 };

const toDateInput = (d) => d.toISOString().slice(0, 10);

const buildRange = (filter) => {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - RANGE_DAYS[filter]);
  return { from: toDateInput(from), to: toDateInput(to) };
};

export default function SalesAnalyticsChart() {
  const [filter, setFilter] = useState('Week');
  const [daily, setDaily] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchSalesAnalytics(buildRange(filter))
      .then((result) => setDaily(result.daily || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load sales analytics'))
      .finally(() => setLoading(false));
  }, [filter]);

  const chartData = daily.map((d) => ({ name: d.date, revenue: d.revenue, orders: d.orderCount }));

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">Revenue & Sales Trends</h3>
          <p className="text-xs text-slate-500">Track earnings (LKR) from delivered orders over time</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
          {Object.keys(RANGE_DAYS).map((tf) => (
            <button
              key={tf}
              onClick={() => setFilter(tf)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                filter === tf ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      <div className="h-64 w-full pt-2">
        {loading ? (
          <div className="h-full w-full flex items-center justify-center text-xs text-slate-400">Loading…</div>
        ) : chartData.length === 0 ? (
          <div className="h-full w-full flex items-center justify-center text-xs text-slate-400">
            No delivered orders in this period.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00875A" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#00875A" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#002E23', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                formatter={(value, name) => name === 'revenue'
                  ? [`LKR ${Number(value).toLocaleString()}`, 'Revenue']
                  : [value, 'Orders']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#00875A" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
