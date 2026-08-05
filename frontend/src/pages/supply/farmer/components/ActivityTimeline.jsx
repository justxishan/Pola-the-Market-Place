import React from 'react';
import { Plus, CheckCircle, Wallet, RefreshCw, Star } from 'lucide-react';

export default function ActivityTimeline() {
  const timeline = [
    { id: '1', event: 'Added 500kg Samba Paddy Rice listing', time: 'Today 09:15 AM', icon: Plus, bg: 'bg-emerald-100 text-emerald-700' },
    { id: '2', event: 'Accepted order #ORD-8918 from Saman Stores', time: 'Yesterday 04:30 PM', icon: CheckCircle, bg: 'bg-blue-100 text-blue-700' },
    { id: '3', event: 'Bank withdrawal LKR 140,000 processed', time: '02 Aug 2026', icon: Wallet, bg: 'bg-teal-100 text-teal-700' },
    { id: '4', event: 'Updated stock levels for Organic Red Onions', time: '01 Aug 2026', icon: RefreshCw, bg: 'bg-amber-100 text-amber-700' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Recent Activity</h3>
        <p className="text-xs text-slate-500">Audit trail of farm portal operations</p>
      </div>

      <div className="relative pl-4 border-l-2 border-slate-100 space-y-4 my-2">
        {timeline.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="relative flex items-start gap-3">
              <span className={`absolute -left-[25px] top-0 p-1 rounded-full ${item.bg} ring-4 ring-white`}>
                <Icon size={12} />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-800">{item.event}</p>
                <p className="text-[10px] text-slate-400">{item.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}