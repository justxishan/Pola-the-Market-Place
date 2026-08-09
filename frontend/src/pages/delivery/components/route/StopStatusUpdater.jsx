import React from 'react';
import { MapPin, Navigation2, CheckCircle2, Lock } from 'lucide-react';

export default function StopStatusUpdater({ stop, isCurrent, allDone, onMarkArrived, onCompleteStop }) {
  if (allDone) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm text-center text-xs text-slate-500 font-semibold">
        All stops completed for this route. 🎉
      </div>
    );
  }

  if (!stop) return null;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <span className="text-[10px] font-bold text-slate-400 uppercase">{stop.type === 'pickup' ? 'Pickup Stop' : 'Drop-off Stop'}</span>
        <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
          <MapPin size={14} className="text-slate-500" /> {stop.label}
        </h3>
        <p className="text-[11px] text-slate-500 mt-1">Order {stop.orderId} · ETA {stop.eta}</p>
      </div>

      {!isCurrent && stop.status !== 'done' && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 font-semibold">
          <Lock size={13} /> Complete earlier stops first
        </div>
      )}

      {stop.status === 'done' && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-[11px] text-emerald-700 font-bold">
          <CheckCircle2 size={13} /> Stop completed
        </div>
      )}

      {isCurrent && stop.status === 'pending' && (
        <button
          onClick={() => onMarkArrived(stop)}
          className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
        >
          <Navigation2 size={14} /> Mark Arrived
        </button>
      )}

      {isCurrent && stop.status === 'in-progress' && (
        <button
          onClick={() => onCompleteStop(stop)}
          className="w-full px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
        >
          <CheckCircle2 size={14} /> Complete Stop
        </button>
      )}
    </div>
  );
}