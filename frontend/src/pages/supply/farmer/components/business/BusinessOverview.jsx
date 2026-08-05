import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Package, Users, ShoppingBag, HelpCircle } from 'lucide-react';

export function BusinessOverview() {
  const kpis = [
    { title: 'Total Revenue', value: 'LKR 4,250,000', trend: '+14.2%', isPositive: true, icon: DollarSign, sub: 'vs last month' },
    { title: 'Net Profit', value: 'LKR 840,000', trend: '+8.1%', isPositive: true, icon: TrendingUp, sub: 'After Dambulla Hub fees' },
    { title: 'Orders Completed', value: '342', trend: '-2.4%', isPositive: false, icon: ShoppingBag, sub: 'Dispatched successfully' },
    { title: 'Avg Order Value', value: 'LKR 12,420', trend: '+18.5%', isPositive: true, icon: Package, sub: 'Per wholesale cart' },
    { title: 'Returning Buyers', value: '68%', trend: '+4.0%', isPositive: true, icon: Users, sub: 'Loyalty rate' },
    { title: 'Pending Payouts', value: 'LKR 320,000', trend: 'Processing', isPositive: true, icon: DollarSign, sub: 'Expected in 2 days' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon || HelpCircle;
          return (
            <div key={idx} className="bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition duration-300 group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2.5 bg-slate-50 rounded-xl group-hover:bg-emerald-50 transition">
                  <Icon size={18} className="text-slate-600 group-hover:text-emerald-700" />
                </div>
                <span className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                  kpi.trend === 'Processing' ? 'bg-blue-50 text-blue-700' :
                  kpi.isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}>
                  {kpi.isPositive && kpi.trend !== 'Processing' && <TrendingUp size={10} />}
                  {!kpi.isPositive && kpi.trend !== 'Processing' && <TrendingDown size={10} />}
                  {kpi.trend}
                </span>
              </div>
              <div>
                <h3 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">{kpi.title}</h3>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-slate-800 tracking-tight">{kpi.value}</span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium mt-1">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BusinessOverview;