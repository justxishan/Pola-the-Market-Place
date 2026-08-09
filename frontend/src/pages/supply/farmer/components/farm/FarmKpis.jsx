// src/components/farm/FarmKpis.jsx
import React from 'react';
import { ShieldCheck, Package, Star, ShoppingBag, Clock, Award } from 'lucide-react';

export const FarmKpis = ({ farmData }) => {
  const metrics = [
    { label: "Account Status", value: "Active Wholesale Provider", icon: ShieldCheck, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Trust Verification", value: "Verified Merchant", icon: Award, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Years in Operation", value: `${2026 - parseInt(farmData.establishedYear)} Years`, icon: Clock, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "Active Crops Listed", value: `${farmData.totalCrops} Products`, icon: Package, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "Wholesaler Rating", value: `${farmData.rating} / 5.0`, icon: Star, color: "text-amber-300", bg: "bg-amber-400/10" },
    { label: "Fulfilled DEC Orders", value: `${farmData.totalOrders}+ Traded`, icon: ShoppingBag, color: "text-purple-400", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {metrics.map((m, idx) => {
        const Icon = m.icon;
        return (
          <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">{m.label}</span>
              <div className={`p-2 rounded-lg ${m.bg}`}>
                <Icon className={`w-4 h-4 ${m.color}`} />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-lg font-bold text-slate-100">{m.value}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};