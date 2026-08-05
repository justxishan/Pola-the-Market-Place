// src/components/farm/FarmLocationSection.jsx
import React from 'react';
import { MapPin, Compass, Navigation } from 'lucide-react';

export const FarmLocationSection = ({ farmData }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-lg font-bold text-slate-100">Logistics & Hub Proximity</h2>
        <p className="text-xs text-slate-400">GPS location for PickMe-style crop route dispatches</p>
      </div>

      <div className="h-48 rounded-xl bg-slate-950 border border-slate-800 relative overflow-hidden flex items-center justify-center">
        <div className="text-center p-4">
          <Compass className="w-8 h-8 text-emerald-400 mx-auto mb-2 animate-pulse" />
          <p className="text-xs text-slate-300 font-semibold">Interactive Location Map Placeholder</p>
          <p className="text-[11px] text-slate-500 mt-1">GPS Coordinates: 7.8731° N, 80.6517° E</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
          <Navigation className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div>
            <div className="text-xs text-slate-400">Central Hub Proximity</div>
            <div className="text-sm font-semibold text-slate-200">{farmData.hubDistance}</div>
          </div>
        </div>
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
          <MapPin className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div>
            <div className="text-xs text-slate-400">Market Region</div>
            <div className="text-sm font-semibold text-slate-200">{farmData.district} District, {farmData.province}</div>
          </div>
        </div>
      </div>
    </div>
  );
};