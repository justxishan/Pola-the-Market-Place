import React from 'react';
import { Pencil, KeyRound } from 'lucide-react';

export default function SystemSettingsPanel({ settings = [], onEdit }) {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3">
        <h3 className="text-base font-bold text-slate-800">Platform Settings</h3>
        <p className="text-xs text-slate-500">Global configuration values used across the marketplace</p>
      </div>
      <div className="divide-y divide-slate-100">
        {settings.map((s) => (
          <div key={s.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/60">
            <div className="flex items-start gap-3 min-w-0">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-500 shrink-0"><KeyRound size={14} /></div>
              <div className="min-w-0">
                <p className="text-xs font-mono font-bold text-slate-700 truncate">{s.key}</p>
                <p className="text-[11px] text-slate-500">{s.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">{s.value}</span>
              <button
                onClick={() => onEdit(s)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <Pencil size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
