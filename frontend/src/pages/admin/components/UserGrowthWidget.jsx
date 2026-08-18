import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { UserPlus } from 'lucide-react';
import { fetchAdminUserGrowth } from '../../../api/admin';

// Batch 10 (Admin Dashboard Home) / step 2. Wired to the same
// GET /api/admin/analytics/users endpoint UserGrowthChart.jsx (Batch 9)
// already renders — adminAnalyticsService.getUserGrowthTrend returns
// cumulative signups per month by role, so this dashboard widget can
// never drift from the full Analytics page's own chart. Kept as a bar
// chart (vs. the Analytics page's line chart) purely as a visual
// distinction between the compact dashboard widget and the full-page
// view, same as the two Revenue charts differ (area vs. area, but
// dashboard-compact height here too).
//
// 'YYYY-MM' -> 'Aug' for the chart's X axis — same helper
// RevenueAnalyticsChart.jsx / UserGrowthChart.jsx already use.
const monthLabel = (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });

export default function UserGrowthWidget() {
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchAdminUserGrowth()
      .then((data) => { if (!cancelled) setTrend(data.map((d) => ({ ...d, month: monthLabel(d.month) }))); })
      .catch((err) => { if (!cancelled) setError(err.response?.data?.message || 'Failed to load user growth'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">User Growth</h3>
          <p className="text-xs text-slate-500">Customers vs. farmers, cumulative by month</p>
        </div>
        <span className="p-2 bg-blue-100 text-blue-700 rounded-xl">
          <UserPlus size={18} />
        </span>
      </div>

      <div className="h-64 w-full">
        {loading ? (
          <div className="h-full w-full animate-pulse bg-slate-100 rounded-xl" />
        ) : error ? (
          <div className="h-full flex items-center justify-center text-sm text-rose-600">{error}</div>
        ) : trend.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">No signups yet</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="customers" name="Customers" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="farmers" name="Farmers" fill="#10B981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
