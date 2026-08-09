import React from 'react';
import { PackageCheck, Clock, Truck, CheckCircle2 } from 'lucide-react';

export default function DeliveryKpis({ deliveries = [] }) {
  const total = deliveries.length;
  const pendingAcceptance = deliveries.filter(d => d.deliveryStatus === 'Assigned').length;
  const active = deliveries.filter(d => ['Accepted', 'Picked Up', 'In Transit'].includes(d.deliveryStatus)).length;
  const deliveredToday = deliveries.filter(d => d.deliveryStatus === 'Delivered').length;

  const kpis = [
    { label: 'Total Assigned', value: total, icon: PackageCheck, color: 'text-blue-700', bg: 'bg-blue-100' },
    { label: 'Pending Acceptance', value: pendingAcceptance, icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' },
    { label: 'Active Deliveries', value: active, icon: Truck, color: 'text-indigo-700', bg: 'bg-indigo-100' },
    { label: 'Delivered Today', value: deliveredToday, icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-100' },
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
            <div className={`p-2 rounded-xl ${kpi.bg} ${kpi.color}`}>
              <Icon size={16} />
            </div>
          </div>
        );
      })}
    </div>
  );
}