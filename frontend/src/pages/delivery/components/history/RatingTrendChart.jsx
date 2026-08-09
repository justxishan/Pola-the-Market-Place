import React from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

export default function RatingTrendChart({ data }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Deliveries & Rating Trend</h3>
        <p className="text-xs text-slate-500">Monthly completed deliveries vs. average customer rating</p>
      </div>

      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" domain={[0, 5]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#0B1B33', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} />
            <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 600 }} />
            <Bar yAxisId="left" dataKey="deliveries" name="Deliveries" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={28} />
            <Line yAxisId="right" type="monotone" dataKey="rating" name="Avg Rating" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}