import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';

const perfData = [
  { month: 'Jan', revenue: 1200000, spend: 180000 },
  { month: 'Feb', revenue: 1500000, spend: 210000 },
  { month: 'Mar', revenue: 1800000, spend: 240000 },
  { month: 'Apr', revenue: 2200000, spend: 290000 },
  { month: 'May', revenue: 2500000, spend: 310000 },
  { month: 'Jun', revenue: 2800000, spend: 340000 },
];

export function MarketingAnalytics() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">Campaign ROI & Revenue Attribution</h3>
          <p className="text-[11px] text-slate-500">Comparing total promotion expenditure vs gross market revenue generated</p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={perfData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00875A" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#00875A" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `LKR ${v/1000}k`} />
              <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
              <Area type="monotone" dataKey="revenue" stroke="#00875A" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" name="Campaign Revenue" />
              <Area type="monotone" dataKey="spend" stroke="#F59E0B" strokeWidth={2} fillOpacity={0} name="Marketing Spend" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default MarketingAnalytics;