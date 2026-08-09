import React from 'react';
import { 
  ShoppingBag, 
  Clock, 
  Package, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Wallet, 
  RotateCcw 
} from 'lucide-react';

export default function OrderKpis({ orders = [] }) {
  const totalOrders = orders.length;
  const newOrders = orders.filter(o => o.status === 'New').length;
  const processingOrders = orders.filter(o => ['Accepted', 'Preparing', 'Packed'].includes(o.status)).length;
  const readyForPickup = orders.filter(o => o.status === 'Ready for Pickup').length;
  const inTransit = orders.filter(o => o.status === 'In Transit').length;
  const completed = orders.filter(o => ['Delivered', 'Completed'].includes(o.status)).length;
  const cancelled = orders.filter(o => o.status === 'Cancelled').length;
  const totalRevenue = orders
    .filter(o => !['Cancelled', 'Refunded'].includes(o.status))
    .reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0);

  const kpis = [
    { label: 'Total Orders', value: totalOrders, icon: ShoppingBag, color: 'text-slate-700', bg: 'bg-slate-100' },
    { label: 'New Orders', value: newOrders, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Processing', value: processingOrders, icon: Package, color: 'text-amber-600', bg: 'bg-amber-100' },
    { label: 'Ready Pickup', value: readyForPickup, icon: CheckCircle2, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'In Transit', value: inTransit, icon: Truck, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    { label: 'Completed', value: completed, icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'Cancelled', value: cancelled, icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-100' },
    { label: 'Total Revenue', value: `LKR ${totalRevenue.toLocaleString()}`, icon: Wallet, color: 'text-teal-700', bg: 'bg-teal-100' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div key={idx} className="bg-white/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{kpi.label}</span>
              <div className={`p-1.5 rounded-lg ${kpi.bg} ${kpi.color}`}>
                <Icon size={14} />
              </div>
            </div>
            <div className="mt-2">
              <span className="text-base font-black text-slate-800 tracking-tight block">{kpi.value}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}