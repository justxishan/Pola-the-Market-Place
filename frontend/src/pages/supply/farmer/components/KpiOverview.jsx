import React from 'react';
import { TrendingUp, Clock, Sprout, AlertTriangle, PackageCheck, Users, Star } from 'lucide-react';

export default function KpiOverview({ onCardClick }) {
  const kpis = [
    { id: 'revenue', title: "Today's Revenue", value: "LKR 18,500", change: "+12.5%", trend: "up", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-100/80" },
    { id: 'pending', title: "Pending Orders", value: "3 Orders", change: "Requires action", trend: "neutral", icon: Clock, color: "text-amber-600", bg: "bg-amber-100/80" },
    { id: 'active', title: "Active Products", value: "8 Crops", change: "2 near harvest", trend: "up", icon: Sprout, color: "text-teal-600", bg: "bg-teal-100/80" },
    { id: 'low_stock', title: "Low Stock Items", value: "2 Items", change: "Re-stock recommended", trend: "down", icon: AlertTriangle, color: "text-rose-600", bg: "bg-rose-100/80" },
    { id: 'deliveries', title: "Completed Deliveries", value: "34 Orders", change: "+8 this week", trend: "up", icon: PackageCheck, color: "text-blue-600", bg: "bg-blue-100/80" },
    { id: 'customers', title: "Returning Buyers", value: "18 Stores", change: "82% retention", trend: "up", icon: Users, color: "text-indigo-600", bg: "bg-indigo-100/80" },
    { id: 'rating', title: "Average Rating", value: "4.9 / 5.0", change: "128 total reviews", trend: "up", icon: Star, color: "text-yellow-600", bg: "bg-yellow-100/80" }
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