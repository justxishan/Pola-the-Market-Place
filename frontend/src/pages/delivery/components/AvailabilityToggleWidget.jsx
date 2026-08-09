import React, { useState } from 'react';
import { Zap, Power } from 'lucide-react';

export default function AvailabilityToggleWidget() {
  const [available, setAvailable] = useState(true);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-800">Availability Status</h3>
          <p className="text-xs text-slate-500">Controls whether you receive new delivery requests</p>
        </div>
        <span className={`p-2 rounded-xl ${available ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
          {available ? <Zap size={18} /> : <Power size={18} />}
        </span>
      </div>

      <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50">
        <div>
          <p className={`text-sm font-bold ${available ? 'text-emerald-700' : 'text-slate-500'}`}>
            {available ? "You're Online" : "You're Offline"}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {available ? 'Ready to receive delivery requests' : 'New requests are paused'}
          </p>
        </div>

        <button
          onClick={() => setAvailable((v) => !v)}
          className={`relative w-14 h-7 rounded-full transition-colors duration-200 ${
            available ? 'bg-emerald-500' : 'bg-slate-300'
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
              available ? 'translate-x-7' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}