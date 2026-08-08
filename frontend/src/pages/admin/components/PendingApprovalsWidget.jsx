import React from 'react';
import { BadgeCheck, FileWarning, RefreshCcw, ChevronRight } from 'lucide-react';

export default function PendingApprovalsWidget({ onNavigate }) {
  const queues = [
    { id: 'verification', label: 'Farmer Verifications', count: 6, icon: BadgeCheck, color: 'text-emerald-700 bg-emerald-100' },
    { id: 'orders', label: 'Open Disputes', count: 3, icon: FileWarning, color: 'text-rose-700 bg-rose-100' },
    { id: 'orders', label: 'Refund Requests', count: 5, icon: RefreshCcw, color: 'text-purple-700 bg-purple-100' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Pending Approvals</h3>
        <p className="text-xs text-slate-500">Queues awaiting admin action</p>
      </div>

      <div className="space-y-2.5">
        {queues.map((q, i) => {
          const Icon = q.icon;
          return (
            <button
              key={i}
              onClick={() => onNavigate && onNavigate(q.id)}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition"
            >
              <div className="flex items-center gap-3">
                <span className={`p-2 rounded-lg ${q.color}`}>
                  <Icon size={15} />
                </span>
                <span className="text-xs font-semibold text-slate-800">{q.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">{q.count}</span>
                <ChevronRight size={14} className="text-slate-400" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
