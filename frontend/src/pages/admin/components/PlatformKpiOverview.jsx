import React from 'react';
import { Users, BadgeCheck, ShoppingCart, AlertTriangle, TrendingUp, Store, RefreshCcw } from 'lucide-react';

export default function PlatformKpiOverview({ onCardClick }) {
  const kpis = [
    { id: 'users', title: "Total Users", value: "2,481", change: "+64 this week", trend: "up", icon: Users, color: "text-blue-600", bg: "bg-blue-100/80" },
    { id: 'farmers', title: "Active Farmers", value: "312", change: "6 pending review", trend: "neutral", icon: Store, color: "text-emerald-600", bg: "bg-emerald-100/80" },
    { id: 'verification', title: "Pending Verifications", value: "6", change: "Action required", trend: "down", icon: BadgeCheck, color: "text-amber-600", bg: "bg-amber-100/80" },
    { id: 'orders', title: "Orders Today", value: "184", change: "+12% vs yesterday", trend: "up", icon: ShoppingCart, color: "text-indigo-600", bg: "bg-indigo-100/80" },
    { id: 'gmv', title: "Platform GMV (MTD)", value: "LKR 28.4M", change: "+9.2%", trend: "up", icon: TrendingUp, color: "text-teal-600", bg: "bg-teal-100/80" },
    { id: 'disputes', title: "Open Disputes", value: "3", change: "Needs resolution", trend: "down", icon: AlertTriangle, color: "text-rose-600", bg: "bg-rose-100/80" },
    { id: 'refunds', title: "Refund Requests", value: "5", change: "Avg. 1.2 days to close", trend: "neutral", icon: RefreshCcw, color: "text-purple-600", bg: "bg-purple-100/80" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.id}
            onClick={() => onCardClick && onCardClick(kpi.id)}
            className="group cursor-pointer bg-white/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{kpi.title}</span>
              <div className={`p-2 rounded-xl ${kpi.bg} transition-transform group-hover:scale-110`}>
                <Icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-black text-slate-800 tracking-tight">{kpi.value}</div>
              <div className={`text-[11px] font-semibold mt-1 ${
                kpi.trend === 'up' ? 'text-emerald-600' : kpi.trend === 'down' ? 'text-rose-600' : 'text-amber-600'
              }`}>
                {kpi.change}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
