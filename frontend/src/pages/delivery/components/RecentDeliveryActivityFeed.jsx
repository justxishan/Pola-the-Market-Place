import React from 'react';
import { PackageCheck, Truck, Star, CheckCircle2, Package } from 'lucide-react';

export default function RecentDeliveryActivityFeed() {
  const timeline = [
    { id: '1', event: 'Delivered order #ORD-2291 to Nadeesha Silva', time: 'Today 11:20 AM', icon: PackageCheck, bg: 'bg-emerald-100 text-emerald-700' },
    { id: '2', event: 'Picked up order #ORD-2288 from Green Valley Farm', time: 'Today 10:05 AM', icon: Truck, bg: 'bg-blue-100 text-blue-700' },
    { id: '3', event: 'Received 5★ rating for order #ORD-2277', time: 'Today 09:40 AM', icon: Star, bg: 'bg-amber-100 text-amber-700' },
    { id: '4', event: 'Marked order #ORD-2270 as delivered', time: 'Yesterday 05:15 PM', icon: CheckCircle2, bg: 'bg-emerald-100 text-emerald-700' },
    { id: '5', event: 'Accepted delivery request #ORD-2265', time: 'Yesterday 02:30 PM', icon: Package, bg: 'bg-slate-100 text-slate-700' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Recent Activity</h3>
        <p className="text-xs text-slate-500">Your latest delivery updates</p>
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