import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchAdminRegionBreakdown } from '../../../../api/admin';

export default function RegionBreakdownChart() {
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminRegionBreakdown()
      .then((data) => { if (!cancelled) setRegions(data); })
      .catch((err) => { if (!cancelled) setError(err?.response?.data?.message || 'Failed to load region breakdown'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Orders by Region</h3>
        <p className="text-xs text-slate-500">Where demand is concentrated across Sri Lanka</p>
      </div>
      <div className="h-72 w-full pt-2">
        {loading ? (
          <div className="h-full w-full animate-pulse bg-slate-100 rounded-xl" />
        ) : error ? (
          <div className="h-full flex items-center justify-center text-sm text-rose-600">{error}</div>
        ) : regions.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">No orders yet</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regions} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="region" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1A1A2E', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                formatter={(value) => [`${value} orders`, 'Orders']}
              />
              <Bar dataKey="orders" fill="#DC2626" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
