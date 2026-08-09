import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Star } from 'lucide-react';

const chartData = {
  Week: [
    { name: 'Mon', deliveries: 6 },
    { name: 'Tue', deliveries: 8 },
    { name: 'Wed', deliveries: 7 },
    { name: 'Thu', deliveries: 9 },
    { name: 'Fri', deliveries: 10 },
    { name: 'Sat', deliveries: 12 },
    { name: 'Sun', deliveries: 8 },
  ],
  Month: [
    { name: 'Week 1', deliveries: 42 },
    { name: 'Week 2', deliveries: 51 },
    { name: 'Week 3', deliveries: 47 },
    { name: 'Week 4', deliveries: 58 },
  ],
};

export default function PerformanceRatingWidget() {
  const [filter, setFilter] = useState('Week');

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">Delivery Performance</h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Star size={13} className="text-amber-500 fill-amber-500" />
            <span className="text-xs font-bold text-slate-700">4.8 average rating</span>
            <span className="text-xs text-slate-400">· 128 reviews</span>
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
          <BarChart data={chartData[filter]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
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