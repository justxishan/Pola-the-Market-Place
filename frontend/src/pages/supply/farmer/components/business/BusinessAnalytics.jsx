import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const revenueData = [
  { day: 'Mon', revenue: 120000, dispatched: 105000 },
  { day: 'Tue', revenue: 180000, dispatched: 170000 },
  { day: 'Wed', revenue: 150000, dispatched: 140000 },
  { day: 'Thu', revenue: 210000, dispatched: 195000 },
  { day: 'Fri', revenue: 280000, dispatched: 260000 },
  { day: 'Sat', revenue: 310000, dispatched: 300000 },
  { day: 'Sun', revenue: 190000, dispatched: 180000 },
];

export function BusinessAnalytics() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in slide-in-from-bottom-2 duration-300">
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">Gross Revenue vs Dispatched Value</h3>
          <p className="text-[11px] text-slate-500 mt-1">Tracking catalog pre-sales vs verified physical loads at the hub</p>
        </div>
        
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00875A" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00875A" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(val) => `LKR ${val/1000}k`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} 
                itemStyle={{ color: '#fff' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#00875A" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" name="Listed Value" />
              <Area type="monotone" dataKey="dispatched" stroke="#0EA5E9" strokeWidth={2} fillOpacity={0} name="Hub Verified" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">Top Performing Crop Categories</h3>
          <p className="text-[11px] text-slate-500 mt-1">Volume sold by category to wholesale buyers</p>
        </div>

        <div className="space-y-4 pt-2">
          {[
            { name: 'Samba & Nadu Rice', value: 45, color: 'bg-[#00875A]' },
            { name: 'Root Vegetables (Carrot, Beet)', value: 28, color: 'bg-[#0EA5E9]' },
            { name: 'Onions & Spices', value: 15, color: 'bg-[#F59E0B]' },
            { name: 'Leafy Greens', value: 12, color: 'bg-[#8B5CF6]' },
          ].map((item, idx) => (
            <div key={idx}>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>{item.name}</span>
                <span>{item.value}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div className={`${item.color} h-2.5 rounded-full`} style={{ width: `${item.value}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default BusinessAnalytics;