import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';

const analyticsData = [
  { month: 'Jan', newCust: 4, returningCust: 12, revenue: 180000 },
  { month: 'Feb', newCust: 6, returningCust: 15, revenue: 240000 },
  { month: 'Mar', newCust: 8, returningCust: 18, revenue: 310000 },
  { month: 'Apr', newCust: 5, returningCust: 22, revenue: 390000 },
  { month: 'May', newCust: 10, returningCust: 28, revenue: 480000 },
  { month: 'Jun', newCust: 12, returningCust: 35, revenue: 620000 },
];

export default function CustomerAnalyticsSection() {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Customer Behavior & Growth Analytics</h3>
          <p className="text-xs text-slate-500">Track retention rates, new acquisition trends, and spending patterns</p>
        </div>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
          Live CRM Intelligence
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Growth Trend */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-700 block">New vs Returning Buyers Trend</span>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#002E23', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                <Bar dataKey="newCust" fill="#0EA5E9" name="New Customers" radius={[4, 4, 0, 0]} />
                <Bar dataKey="returningCust" fill="#00875A" name="Returning Buyers" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Volume per Customer */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-700 block">Revenue Generated from Customer Base</span>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsData}>
                <defs>
                  <linearGradient id="custRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00875A" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00875A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#002E23', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                <Area type="monotone" dataKey="revenue" stroke="#00875A" strokeWidth={2.5} fillOpacity={1} fill="url(#custRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}