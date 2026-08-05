// src/components/farm/FarmOperatingSection.jsx
import React from 'react';
import { Clock, Calendar, Truck } from 'lucide-react';

export const FarmOperatingSection = () => {
  const schedule = [
    { day: "Monday - Friday", hours: "05:00 AM - 08:00 PM", dispatch: "Continuous Hub Dispatch" },
    { day: "Saturday", hours: "05:00 AM - 04:00 PM", dispatch: "Morning Window Only" },
    { day: "Sunday", hours: "Closed / Pre-Order Only", dispatch: "No Direct Loading" },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-lg font-bold text-slate-100">Operating Schedule & Dispatch Windows</h2>
        <p className="text-xs text-slate-400">Configure operational timelines for pickup & loading</p>
      </div>

      <div className="space-y-3">
        {schedule.map((item, i) => (
          <div key={i} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-slate-200">{item.day}</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {item.hours}
              </span>
              <span className="flex items-center gap-1 text-slate-300">
                <Truck className="w-3.5 h-3.5 text-slate-500" />
                {item.dispatch}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};