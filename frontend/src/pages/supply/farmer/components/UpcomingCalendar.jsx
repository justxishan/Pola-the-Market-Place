import React from 'react';
import { Calendar, Clock, CheckSquare } from 'lucide-react';

export default function UpcomingCalendar() {
  const tasks = [
    { date: 'Aug 05', title: 'Dispatch 200kg Red Onions to Keells', type: 'Delivery' },
    { date: 'Aug 08', title: 'Expected Samba Rice harvest completion', type: 'Harvest' },
    { date: 'Aug 10', title: 'Organic GAP Certification Renewal', type: 'Deadline' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">Calendar & Schedule</h3>
          <p className="text-xs text-slate-500">Upcoming farm deadlines & dispatch schedules</p>
        </div>
        <Calendar size={18} className="text-emerald-700" />
      </div>

      <div className="space-y-2.5">
        {tasks.map((t, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="bg-emerald-800 text-white font-bold text-[10px] px-2 py-1 rounded-lg text-center shrink-0">
              {t.date}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">{t.title}</p>
              <span className="text-[10px] font-semibold text-slate-400 uppercase">{t.type}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}