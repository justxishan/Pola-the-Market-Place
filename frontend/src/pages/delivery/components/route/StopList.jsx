import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';

const TYPE_BADGE = {
  pickup: 'bg-blue-100 text-blue-700',
  dropoff: 'bg-indigo-100 text-indigo-700',
};

const STATUS_BADGE = {
  pending: 'bg-slate-100 text-slate-600',
  'in-progress': 'bg-amber-100 text-amber-700',
  done: 'bg-emerald-100 text-emerald-700',
};

export default function StopList({ stops, selectedStopId, currentStopId, onSelectStop }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
      {stops.map((s, idx) => {
        const isSelected = s.stopId === selectedStopId;
        const isCurrent = s.stopId === currentStopId;
        return (
          <button
            key={s.stopId}
            onClick={() => onSelectStop(s.stopId)}
            className={`w-full text-left p-4 flex items-center gap-3 transition ${
              isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50/80'
            }`}
          >
            <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold ${
              s.status === 'done' ? 'bg-emerald-600 text-white' : isCurrent ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 border border-slate-200'
            }`}>
              {s.status === 'done' ? <CheckCircle2 size={14} /> : idx + 1}
            </span>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${TYPE_BADGE[s.type]}`}>
                  {s.type === 'pickup' ? 'Pickup' : 'Drop-off'}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{s.orderId}</span>
              </div>
              <p className="text-xs font-bold text-slate-800 truncate mt-0.5">{s.label}</p>
              <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                <Clock size={10} /> ETA {s.eta}
              </p>
            </div>

            <span className={`shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${STATUS_BADGE[s.status]}`}>
              {s.status === 'in-progress' ? 'In Progress' : s.status === 'done' ? 'Done' : 'Pending'}
            </span>
          </button>
        );
      })}
    </div>
  );
}