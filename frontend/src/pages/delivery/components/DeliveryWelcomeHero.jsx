import React from 'react';
import { Truck, PackageCheck, Clock } from 'lucide-react';

export default function DeliveryWelcomeHero({ partnerName = "Kasun", onNavigate }) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0B1B33] via-[#122A4D] to-[#1D4ED8] rounded-2xl p-6 md:p-8 text-white shadow-xl border border-blue-900/40">
      <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
        <Truck size={280} className="text-white" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 rounded-full text-xs font-semibold text-blue-300 border border-blue-400/30 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
            Pola Delivery Network
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {getGreeting()}, {partnerName}! 🚚
          </h1>
          <p className="text-blue-100/90 text-sm leading-relaxed">
            <span className="font-bold text-white">3 deliveries</span> assigned today,{' '}
            <span className="font-bold text-amber-300">2 pickups</span> still pending.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-blue-200">
            <div className="flex items-center gap-1.5 bg-blue-950/40 px-3 py-1.5 rounded-lg border border-blue-800/50">
              <PackageCheck size={14} className="text-emerald-400" /> Completed Today: <strong className="text-white">5</strong>
            </div>
            <div className="flex items-center gap-1.5 bg-blue-950/40 px-3 py-1.5 rounded-lg border border-blue-800/50">
              <Clock size={14} className="text-amber-400" /> Next Pickup: <strong className="text-white">15 min</strong>
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate && onNavigate('deliveries')}
          className="shrink-0 bg-white text-[#0B1B33] font-bold text-sm px-5 py-3 rounded-xl shadow-lg hover:bg-blue-50 transition"
        >
          View Assigned Deliveries →
        </button>
      </div>
    </div>
  );
}