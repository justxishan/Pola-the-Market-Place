import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Star, Loader2 } from 'lucide-react';
import { getMyProfile, getDeliveryHistory } from '../../../api/delivery';

// Batch 3. The mock version had hardcoded Week/Month bar data with no real
// source. Real per-delivery dates exist now (getDeliveryHistory), so this
// buckets rolling windows from them instead — last 7 days for "Week", last
// 4 rolling 7-day windows for "Month" (calendar week/month buckets would
// show misleadingly empty bars early in a week or month; rolling windows
// don't have that problem and need no extra backend support).
function bucketByDay(items, days = 7) {
  const buckets = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    buckets.push({ key: day.toDateString(), name: day.toLocaleDateString('en-LK', { weekday: 'short' }), deliveries: 0 });
  }
  items.forEach((h) => {
    const key = new Date(h.completedDate).toDateString();
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) bucket.deliveries += 1;
  });
  return buckets.map(({ name, deliveries }) => ({ name, deliveries }));
}

function bucketByWeek(items, weeks = 4) {
  const now = new Date();
  const buckets = [];
  for (let i = weeks - 1; i >= 0; i -= 1) {
    const end = new Date(now);
    end.setDate(now.getDate() - i * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    buckets.push({ start, end, name: `Week ${weeks - i}`, deliveries: 0 });
  }
  items.forEach((h) => {
    const date = new Date(h.completedDate);
    const bucket = buckets.find((b) => date >= b.start && date <= b.end);
    if (bucket) bucket.deliveries += 1;
  });
  return buckets.map(({ name, deliveries }) => ({ name, deliveries }));
}

export default function PerformanceRatingWidget() {
  const [filter, setFilter] = useState('Week');
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileResult, historyResult] = await Promise.all([
        getMyProfile(),
        getDeliveryHistory({ page: 1, limit: 200 })
      ]);
      setProfile(profileResult);
      setHistory(historyResult.items);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load performance data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const chartData = useMemo(() => (
    filter === 'Week' ? bucketByDay(history, 7) : bucketByWeek(history, 4)
  ), [history, filter]);

  if (loading) {
    return (
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-center h-64 text-slate-400 gap-2">
        <Loader2 size={16} className="animate-spin" /> Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-rose-200 shadow-sm text-center text-rose-600 text-sm font-semibold">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">Delivery Performance</h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Star size={13} className="text-amber-500 fill-amber-500" />
            <span className="text-xs font-bold text-slate-700">{profile.averageRating.toFixed(1)} average rating</span>
            <span className="text-xs text-slate-400">
              · {profile.ratingCount} {profile.ratingCount === 1 ? 'review' : 'reviews'}
            </span>
          </div>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
          {['Week', 'Month'].map((tf) => (
            <button
              key={tf}
              onClick={() => setFilter(tf)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                filter === tf ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0B1B33', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
              formatter={(value) => [value, 'Deliveries']}
            />
            <Bar dataKey="deliveries" fill="#2563EB" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
