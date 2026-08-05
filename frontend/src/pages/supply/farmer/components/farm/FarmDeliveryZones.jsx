// src/components/farm/FarmDeliveryZones.jsx
import React from 'react';
import { Truck, MapPin, Plus } from 'lucide-react';

export const FarmDeliveryZones = ({ zones }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Logistics & Direct Delivery Zones</h2>
          <p className="text-xs text-slate-400">Configured transport routes and estimated dispatch fees</p>
        </div>
        <button className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl transition">
          <Plus className="w-3.5 h-3.5" />
          Add Zone
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {zones.map((zone) => (
          <div key={zone.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-200">{zone.zone}</h4>
            </div>

            <div className="space-y-1 text-xs text-slate-400 border-t border-slate-900 pt-2">
              <div className="flex justify-between">
                <span>Coverage Radius:</span>
                <span className="text-slate-200 font-mono">{zone.radius}</span>
              </div>
              <div className="flex justify-between">
                <span>Base Freight Fee:</span>
                <span className="text-slate-200 font-mono">{zone.fee}</span>
              </div>
              <div className="flex justify-between">
                <span>Est. Lead Time:</span>
                <span className="text-emerald-400 font-semibold">{zone.leadTime}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};