import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, CheckCircle, AlertTriangle, Coins, Truck } from 'lucide-react';

const analyticsData = [
  { day: 'Mon', orders: 12, total: 45000 },
  { day: 'Tue', orders: 18, total: 82000 },
  { day: 'Wed', orders: 15, total: 61000 },
  { day: 'Thu', orders: 22, total: 110000 },
  { day: 'Fri', orders: 28, total: 145000 },
  { day: 'Sat', orders: 32, total: 180000 },
  { day: 'Sun', orders: 20, total: 95000 },
];

export default function OrderAnalyticsSection() {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Order Performance Analytics</h3>
          <p className="text-xs text-slate-500">Key order fulfillment metrics & daily revenue volume</p>
        </div>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
          Live Sync Active
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Trend Chart */}
        <div className="lg:col-span-2 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analyticsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="orderAnalyticsRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00875A" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00875A" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#002E23', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                formatter={(val) => [`LKR ${Number(val).toLocaleString()}`, 'Daily Volume']}
              />
              <Area type="monotone" dataKey="total" stroke="#00875A" strokeWidth={2.5} fillOpacity={1} fill="url(#orderAnalyticsRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Analytics KPIs */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-slate-400 font-bold uppercase flex items-center gap-1 text-[10px]">
              <CheckCircle size={12} className="text-emerald-600" /> Completion Rate
            </span>
            <span className="text-lg font-black text-slate-800 block">94.8%</span>
            <span className="text-[10px] text-emerald-600 font-medium">+2.1% this week</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-slate-400 font-bold uppercase flex items-center gap-1 text-[10px]">
              <AlertTriangle size={12} className="text-rose-600" /> Cancellation Rate
            </span>
            <span className="text-lg font-black text-slate-800 block">1.2%</span>
            <span className="text-[10px] text-rose-600 font-medium">-0.4% lower</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-slate-400 font-bold uppercase flex items-center gap-1 text-[10px]">
              <Coins size={12} className="text-amber-600" /> Avg Order Value
            </span>
            <span className="text-lg font-black text-slate-800 block">LKR 42,500</span>
            <span className="text-[10px] text-emerald-600 font-medium">Bulk trade lead</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-slate-400 font-bold uppercase flex items-center gap-1 text-[10px]">
              <Truck size={12} className="text-indigo-600" /> Delivery Performance
            </span>
            <span className="text-lg font-black text-slate-800 block">98.2%</span>
            <span className="text-[10px] text-slate-500 font-medium">Pola Logistics</span>
          </div>
        </div>
      </div>
    </div>
  );
}