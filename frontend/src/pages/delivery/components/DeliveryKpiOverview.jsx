import React from 'react';
import { Package, CheckCircle2, Clock, Navigation, Wallet, TrendingUp, Star } from 'lucide-react';

export default function DeliveryKpiOverview({ onCardClick }) {
  const kpis = [
    { id: 'total', title: "Today's Deliveries", value: "8", change: "3 remaining", trend: "neutral", icon: Package, color: "text-blue-600", bg: "bg-blue-100/80" },
    { id: 'completed', title: "Completed", value: "5", change: "On schedule", trend: "up", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-100/80" },
    { id: 'pending', title: "Pending Pickup", value: "3", change: "Next in 15 min", trend: "down", icon: Clock, color: "text-amber-600", bg: "bg-amber-100/80" },
    { id: 'distance', title: "Distance Today", value: "42 km", change: "+6 km vs avg", trend: "neutral", icon: Navigation, color: "text-indigo-600", bg: "bg-indigo-100/80" },
    { id: 'earnings', title: "Earnings Today", value: "LKR 3,200", change: "+8.4%", trend: "up", icon: Wallet, color: "text-teal-600", bg: "bg-teal-100/80" },
    { id: 'ontime', title: "On-Time Rate", value: "96%", change: "Last 30 days", trend: "up", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-100/80" },
    { id: 'rating', title: "Rating", value: "4.8", change: "128 reviews", trend: "up", icon: Star, color: "text-amber-600", bg: "bg-amber-100/80" },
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