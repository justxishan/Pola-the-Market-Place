import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { fetchAdminCategoryBreakdown } from '../../../../api/admin';

const COLORS = ['#DC2626', '#F59E0B', '#10B981', '#6366F1'];

export default function CategoryBreakdownChart() {
  const [breakdown, setBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminCategoryBreakdown()
      .then((data) => { if (!cancelled) setBreakdown(data); })
      .catch((err) => { if (!cancelled) setError(err?.response?.data?.message || 'Failed to load category breakdown'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Revenue by Category</h3>
        <p className="text-xs text-slate-500">Where GMV is coming from</p>
      </div>
      <div className="h-72 w-full pt-2">
        {loading ? (
          <div className="h-full w-full animate-pulse bg-slate-100 rounded-xl" />
        ) : error ? (
          <div className="h-full flex items-center justify-center text-sm text-rose-600">{error}</div>
        ) : breakdown.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">No category revenue yet</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={breakdown} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} width={90} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1A1A2E', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']}
              />
              <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                {breakdown.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
