import React from 'react';
import { Sprout, Boxes, AlertTriangle, Coins } from 'lucide-react';

export default function ProductKpis({ products = [] }) {
  const totalCrops = products.length;
  const totalStockKg = products.reduce((acc, p) => acc + (Number(p.quantityKg) || 0), 0);
  const lowOrOutOfStockCount = products.filter(p => (Number(p.quantityKg) || 0) <= 200).length;
  const totalValueLkr = products.reduce((acc, p) => acc + ((Number(p.pricePerKg) || 0) * (Number(p.quantityKg) || 0)), 0);

  const kpis = [
    {
      title: 'Total Listed Crops',
      value: `${totalCrops} Crops`,
      subtext: 'Active catalog listings',
      icon: Sprout,
      color: 'text-emerald-700',
      bg: 'bg-emerald-100'
    },
    {
      title: 'Total Inventory Stock',
      value: `${totalStockKg.toLocaleString()} kg`,
      subtext: 'Available for purchase',
      icon: Boxes,
      color: 'text-blue-700',
      bg: 'bg-blue-100'
    },
    {
      title: 'Low / Out of Stock',
      value: `${lowOrOutOfStockCount} Items`,
      subtext: 'Requires restocking',
      icon: AlertTriangle,
      color: 'text-amber-700',
      bg: 'bg-amber-100'
    },
    {
      title: 'Est. Valuation',
      value: `LKR ${totalValueLkr.toLocaleString()}`,
      subtext: 'Total inventory worth',
      icon: Coins,
      color: 'text-teal-700',
      bg: 'bg-teal-100'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi, index) => {
        const Icon = kpi.icon;
        return (
          <div key={index} className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{kpi.title}</p>
              <p className="text-xl font-black text-slate-800 mt-1">{kpi.value}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">{kpi.subtext}</p>
            </div>
            <div className={`p-3 rounded-xl ${kpi.bg} ${kpi.color}`}>
              <Icon size={20} />
            </div>
          </div>
        );
      })}
    </div>
  );
}