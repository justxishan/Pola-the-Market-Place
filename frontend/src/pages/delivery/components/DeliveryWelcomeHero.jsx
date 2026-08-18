import React from 'react';
import { Truck } from 'lucide-react';

// Batch 4 (Delivery Dashboard Home) / step 3. `partnerName` now arrives as
// a real prop from DashboardHome (pulled from AuthContext) — the "Kasun"
// default here only ever shows for a split second before that prop lands,
// or if this component is ever rendered standalone in a test/story.
//
// Also dropped: the fabricated "3 deliveries assigned / 2 pickups pending"
// line and the "Completed Today: 5 / Next Pickup: 15 min" info chips the
// old mock hardcoded. There's no backend endpoint for a same-day-only
// breakdown, and DeliveryKpiOverview (rendered immediately below this
// component on the real dashboard) already shows the accurate real
// numbers it can derive — duplicating a second fetch here just to re-show
// a subset of the same data would be redundant, not wiring it. Same
// reasoning Farmer's WelcomeHero.jsx already applied.
export default function DeliveryWelcomeHero({ partnerName = "Partner", onNavigate }) {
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
            Here's your delivery activity — check your KPIs below for today's queue and earnings.
          </p>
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
