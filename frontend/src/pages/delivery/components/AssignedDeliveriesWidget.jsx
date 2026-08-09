import React from 'react';
import { Package, MapPin, ChevronRight } from 'lucide-react';

export default function AssignedDeliveriesWidget({ onNavigate }) {
  const deliveries = [
    { id: 'ORD-2291', label: 'Drop-off: Kurunegala Town', status: 'In Transit', color: 'text-blue-700 bg-blue-100' },
    { id: 'ORD-2293', label: 'Pickup: Green Valley Farm', status: 'Pending Pickup', color: 'text-amber-700 bg-amber-100' },
    { id: 'ORD-2295', label: 'Drop-off: Mawathagama', status: 'Assigned', color: 'text-slate-700 bg-slate-100' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Assigned Deliveries</h3>
        <p className="text-xs text-slate-500">Your current queue</p>
      </div>

      <div className="space-y-2.5">
        {deliveries.map((d) => (
          <button
            key={d.id}
            onClick={() => onNavigate && onNavigate('deliveries')}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition"
          >
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-blue-50 text-blue-700">
                <Package size={15} />
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-800">{d.id}</p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <MapPin size={10} /> {d.label}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${d.color}`}>{d.status}</span>
              <ChevronRight size={14} className="text-slate-400" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}