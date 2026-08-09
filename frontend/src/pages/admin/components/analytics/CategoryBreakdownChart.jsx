import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { categoryBreakdown } from '../../../../data/adminMockData';

const COLORS = ['#DC2626', '#F59E0B', '#10B981', '#6366F1'];

export default function CategoryBreakdownChart() {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Revenue by Category</h3>
        <p className="text-xs text-slate-500">Where GMV is coming from</p>
      </div>
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={categoryBreakdown} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
            <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
            <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} width={90} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1A1A2E', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
              formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']}
            />
            <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
              {categoryBreakdown.map((_, idx) => (
                <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
