import React from 'react';
import { BadgeCheck, XCircle, UserX, Megaphone, Settings } from 'lucide-react';

export default function RecentActivityFeed() {
  const timeline = [
    { id: '1', event: 'Approved farmer verification for Ruwan Bandara', time: 'Today 10:05 AM', icon: BadgeCheck, bg: 'bg-emerald-100 text-emerald-700' },
    { id: '2', event: 'Rejected verification for Nimal Ekanayake (missing NIC)', time: 'Today 09:20 AM', icon: XCircle, bg: 'bg-rose-100 text-rose-700' },
    { id: '3', event: 'Suspended user account for policy violation', time: 'Yesterday 05:40 PM', icon: UserX, bg: 'bg-amber-100 text-amber-700' },
    { id: '4', event: 'Sent platform-wide notification: "Server maintenance"', time: 'Yesterday 02:10 PM', icon: Megaphone, bg: 'bg-purple-100 text-purple-700' },
    { id: '5', event: 'Updated system setting: max order refund window', time: '02 Aug 2026', icon: Settings, bg: 'bg-blue-100 text-blue-700' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Recent Activity</h3>
        <p className="text-xs text-slate-500">Latest actions from the admin audit log</p>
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
