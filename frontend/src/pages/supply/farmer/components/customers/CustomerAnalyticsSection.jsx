
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { fetchCustomerAnalytics } from '../../../../../api/analytics';

const formatLKR = (n) => `LKR ${Number(n || 0).toLocaleString()}`;

// Batch 6 (Frontend Wiring Plan) — wired to GET /farmers/analytics/customers
// (backend Batch 7). That endpoint returns a point-in-time snapshot per
// customer (orderCount, totalSpent) — it does not return a monthly
// time series, so the old "New vs Returning Buyers" month-by-month bar
// chart can't be reproduced from real data (there's no per-customer
// first-order date to bucket by month). Replaced with two panels the
// snapshot data actually supports: a repeat-vs-one-time split, and a
// ranked bar chart of top customers by spend.
const SPLIT_COLORS = { 'Repeat Buyers': '#00875A', 'One-Time Buyers': '#0EA5E9' };

export default function CustomerAnalyticsSection() {
  const [customers, setCustomers] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [repeatBuyerCount, setRepeatBuyerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCustomerAnalytics()
      .then((result) => {
        setCustomers(result.customers || []);
        setTotalCustomers(result.totalCustomers);
        setRepeatBuyerCount(result.repeatBuyerCount);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load customer analytics'))
      .finally(() => setLoading(false));
  }, []);

  const splitData = [
    { name: 'Repeat Buyers', value: repeatBuyerCount },
    { name: 'One-Time Buyers', value: Math.max(0, totalCustomers - repeatBuyerCount) }
  ];
  const topBySpend = [...customers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 6);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Customer Behavior Analytics</h3>
          <p className="text-xs text-slate-500">Repeat-buyer split and top spenders across all-time orders</p>
        </div>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
          Live CRM Intelligence
        </span>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-xs text-slate-400 text-center py-8">Loading…</p>
      ) : totalCustomers === 0 ? (
        <p className="text-xs text-slate-400 text-center py-8">No customers have ordered yet.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Repeat vs One-Time split */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 block">Repeat vs One-Time Buyers</span>
            <div className="h-56 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={splitData} innerRadius={55} outerRadius={75} paddingAngle={3} dataKey="value">
                    {splitData.map((entry) => (
                      <Cell key={entry.name} fill={SPLIT_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val, name) => [`${val} customers`, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-800">{totalCustomers}</span>
                <span className="text-[10px] uppercase font-bold text-slate-400">Customers</span>
              </div>
            </div>
          </div>

          {/* Top customers by spend */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 block">Top Customers by Spend</span>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topBySpend} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="customerName" type="category" width={90} tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#002E23', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                    formatter={(val) => [formatLKR(val), 'Total Spent']}
                  />
                  <Bar dataKey="totalSpent" fill="#00875A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
