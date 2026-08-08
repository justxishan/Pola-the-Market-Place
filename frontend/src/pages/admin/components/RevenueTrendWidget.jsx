import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const chartData = {
  Week: [
    { name: 'Mon', revenue: 820000 },
    { name: 'Tue', revenue: 940000 },
    { name: 'Wed', revenue: 880000 },
    { name: 'Thu', revenue: 1010000 },
    { name: 'Fri', revenue: 1180000 },
    { name: 'Sat', revenue: 1350000 },
    { name: 'Sun', revenue: 1240500 },
  ],
  Month: [
    { name: 'Week 1', revenue: 5200000 },
    { name: 'Week 2', revenue: 6100000 },
    { name: 'Week 3', revenue: 6800000 },
    { name: 'Week 4', revenue: 7400000 },
  ],
  Year: [
    { name: 'Q1', revenue: 21000000 },
    { name: 'Q2', revenue: 26500000 },
    { name: 'Q3', revenue: 24800000 },
    { name: 'Q4', revenue: 31200000 },
  ],
};

export default function RevenueTrendWidget() {
  const [filter, setFilter] = useState('Week');

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">Platform Revenue Trend</h3>
          <p className="text-xs text-slate-500">GMV (LKR) across the marketplace</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
          {['Week', 'Month', 'Year'].map((tf) => (
            <button
              key={tf}
              onClick={() => setFilter(tf)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                filter === tf ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData[filter]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPlatformRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#DC2626" stopOpacity={0.35}/>
                <stop offset="95%" stopColor="#DC2626" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1A1A2E', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
              formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']}
            />
            <Area type="monotone" dataKey="revenue" stroke="#DC2626" strokeWidth={3} fillOpacity={1} fill="url(#colorPlatformRevenue)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
