import React from 'react';
import { ShoppingCart, DollarSign, AlertTriangle, RefreshCcw } from 'lucide-react';
import { formatLKR } from '../../../../data/adminMockData';

export default function OrderOversightKpis({ orders = [] }) {
  const gmv = orders.reduce((sum, o) => sum + o.amount, 0);
  const kpis = [
    { label: 'Total Orders', value: orders.length, icon: ShoppingCart, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'GMV', value: formatLKR(gmv), icon: DollarSign, color: 'text-emerald-700', bg: 'bg-emerald-100' },
    { label: 'Disputed', value: orders.filter(o => o.status === 'Disputed').length, icon: AlertTriangle, color: 'text-rose-700', bg: 'bg-rose-100' },
    { label: 'Refund Requested', value: orders.filter(o => o.status === 'Refund Requested').length, icon: RefreshCcw, color: 'text-amber-700', bg: 'bg-amber-100' },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div key={idx} className="bg-white/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">{kpi.label}</span>
              <span className="text-lg font-black text-slate-800">{kpi.value}</span>
            </div>
            <div className={`p-2 rounded-xl ${kpi.bg} ${kpi.color}`}><Icon size={16} /></div>
          </div>
        );
      })}
    </div>
  );
}