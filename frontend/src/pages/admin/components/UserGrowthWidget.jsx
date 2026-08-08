import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { UserPlus } from 'lucide-react';

const growthData = [
  { name: 'Mar', Customers: 120, Farmers: 12 },
  { name: 'Apr', Customers: 180, Farmers: 18 },
  { name: 'May', Customers: 240, Farmers: 22 },
  { name: 'Jun', Customers: 310, Farmers: 29 },
  { name: 'Jul', Customers: 420, Farmers: 35 },
  { name: 'Aug', Customers: 480, Farmers: 41 },
];

export default function UserGrowthWidget() {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">User Growth</h3>
          <p className="text-xs text-slate-500">New signups by role, last 6 months</p>
        </div>
        <span className="p-2 bg-blue-100 text-blue-700 rounded-xl">
          <UserPlus size={18} />
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Bar dataKey="Customers" fill="#3B82F6" radius={[6, 6, 0, 0]} />
            <Bar dataKey="Farmers" fill="#10B981" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
