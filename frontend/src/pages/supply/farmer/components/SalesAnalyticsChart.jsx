import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const chartData = {
  Today: [
    { name: '6 AM', revenue: 2000, volume: 10 },
    { name: '9 AM', revenue: 4500, volume: 25 },
    { name: '12 PM', revenue: 8000, volume: 40 },
    { name: '3 PM', revenue: 14000, volume: 65 },
    { name: '6 PM', revenue: 18500, volume: 90 },
  ],
  Week: [
    { name: 'Mon', revenue: 12000, volume: 60 },
    { name: 'Tue', revenue: 19000, volume: 95 },
    { name: 'Wed', revenue: 15000, volume: 70 },
    { name: 'Thu', revenue: 22000, volume: 110 },
    { name: 'Fri', revenue: 28000, volume: 140 },
    { name: 'Sat', revenue: 32000, volume: 160 },
    { name: 'Sun', revenue: 25000, volume: 120 },
  ],
  Month: [
    { name: 'Week 1', revenue: 85000, volume: 420 },
    { name: 'Week 2', revenue: 98000, volume: 510 },
    { name: 'Week 3', revenue: 112000, volume: 600 },
    { name: 'Week 4', revenue: 142500, volume: 730 },
  ],
  Year: [
    { name: 'Q1', revenue: 320000, volume: 1600 },
    { name: 'Q2', revenue: 410000, volume: 2100 },
    { name: 'Q3', revenue: 390000, volume: 1950 },
    { name: 'Q4', revenue: 540000, volume: 2800 },
  ]
};

export default function SalesAnalyticsChart() {
  const [filter, setFilter] = useState('Week');

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">Revenue & Sales Trends</h3>
          <p className="text-xs text-slate-500">Track earnings (LKR) and sales volume over time</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
          {['Today', 'Week', 'Month', 'Year'].map((tf) => (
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

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData[filter]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']}
            />
            <Area type="monotone" dataKey="revenue" stroke="#00875A" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}