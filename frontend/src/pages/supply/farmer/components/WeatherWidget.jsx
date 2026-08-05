import React from 'react';
import { Sun, CloudRain, Wind, Droplets } from 'lucide-react';

export default function WeatherWidget() {
  return (
    <div className="bg-gradient-to-br from-slate-900 to-emerald-950 p-6 rounded-2xl text-white shadow-md space-y-4 border border-emerald-800/40">
      <div className="flex justify-between items-start">
        <div>
          <span className="text-[10px] uppercase font-extrabold tracking-wider text-emerald-400">Farm Weather Alert</span>
          <h3 className="text-lg font-bold">Dambulla, Sri Lanka</h3>
        </div>
        <Sun className="text-amber-400 h-8 w-8 animate-spin-slow" />
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-black">29°C</span>
        <span className="text-xs text-slate-300">Mostly Sunny</span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-xs">
        <div className="flex items-center gap-1.5 text-slate-300">
          <Droplets size={14} className="text-blue-400" />
          <span>72% Hum.</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-300">
          <CloudRain size={14} className="text-teal-400" />
          <span>20% Rain</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-300">
          <Wind size={14} className="text-indigo-400" />
          <span>14 km/h</span>
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-[11px] text-emerald-200">
        💡 <strong>Agri Recommendation:</strong> Optimal conditions for harvesting onions today. Rain forecasted for Thursday evening.
      </div>
    </div>
  );
}