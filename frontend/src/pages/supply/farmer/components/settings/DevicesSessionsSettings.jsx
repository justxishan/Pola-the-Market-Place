import React from 'react';
import { Monitor, Smartphone, Globe, LogOut } from 'lucide-react';

export default function DevicesSessionsSettings() {
  const sessions = [
    { id: '1', device: 'Windows PC • Chrome Browser', location: 'Colombo, Sri Lanka', time: 'Active Now (Current Session)', isCurrent: true, icon: Monitor },
    { id: '2', device: 'Android Mobile • App', location: 'Dambulla, Sri Lanka', time: '2 hours ago', isCurrent: false, icon: Smartphone },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Active Devices & Sessions</h3>
        <p className="text-xs text-slate-500">Monitor active hardware sessions logged into your account.</p>
      </div>

      <div className="space-y-3 text-xs">
        {sessions.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
                  <Icon size={18} />
                </div>
                <div>
                  <span className="font-extrabold text-slate-800 block">{s.device}</span>
                  <span className="text-slate-400 text-[11px]">{s.location} • {s.time}</span>
                </div>
              </div>
              {!s.isCurrent && (
                <button className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded-xl transition">
                  Revoke
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}