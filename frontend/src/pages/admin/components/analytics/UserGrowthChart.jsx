import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchAdminUserGrowth } from '../../../../api/admin';

// 'YYYY-MM' -> 'Aug' for the chart's X axis — same helper as RevenueAnalyticsChart.
const monthLabel = (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });

export default function UserGrowthChart() {
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminUserGrowth()
      .then((data) => { if (!cancelled) setTrend(data.map((d) => ({ ...d, month: monthLabel(d.month) }))); })
      .catch((err) => { if (!cancelled) setError(err?.response?.data?.message || 'Failed to load user growth'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">User Growth</h3>
        <p className="text-xs text-slate-500">Customers vs. farmers, cumulative</p>
      </div>
      <div className="h-72 w-full pt-2">
        {loading ? (
          <div className="h-full w-full animate-pulse bg-slate-100 rounded-xl" />
        ) : error ? (
          <div className="h-full flex items-center justify-center text-sm text-rose-600">{error}</div>
        ) : trend.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">No signups yet</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A2E', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 600 }} />
              <Line type="monotone" dataKey="customers" name="Customers" stroke="#DC2626" strokeWidth={3} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="farmers" name="Farmers" stroke="#10B981" strokeWidth={3} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
