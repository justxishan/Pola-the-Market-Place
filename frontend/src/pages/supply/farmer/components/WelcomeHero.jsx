import React from 'react';
import { PlusCircle, Sprout, ArrowRight } from 'lucide-react';

// Batch 7 (Frontend Wiring Plan) / step 1. `farmerName` now arrives as a
// real prop from DashboardHome (pulled from AuthContext) — the "Janaka"
// default here only ever shows for a split second before that prop lands,
// or if this component is ever rendered standalone in a test/story.
//
// Also dropped: the fabricated pending-orders LKR amount, low-stock count,
// and "Today Earnings" figures the old mock hardcoded. There's no
// backend endpoint for a same-day-only breakdown, and KpiOverview
// (wired in Batch 6, rendered immediately below this component on the
// real dashboard) already shows the accurate all-time versions of the same
// numbers — duplicating a second fetch here just to re-derive a "today"
// slice the backend doesn't expose would be inventing data, not wiring it.
export default function WelcomeHero({ farmerName = "Janaka", onAddListing, onNavigate }) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#002E23] via-[#004D3B] to-[#00875A] rounded-2xl p-6 md:p-8 text-white shadow-xl border border-emerald-700/40">
      {/* Background Farm Pattern Accent */}
      <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
        <Sprout size={280} className="text-white" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 rounded-full text-xs font-semibold text-emerald-300 border border-emerald-400/30 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Pola Direct Farm Network
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {getGreeting()}, {farmerName}! 🌾
          </h1>
          <p className="text-emerald-100/90 text-sm leading-relaxed">
            Here's your daily farm business status — check your KPIs below for today's pending orders and stock levels.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <button
            onClick={onAddListing}
            className="flex items-center justify-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold px-5 py-3 rounded-xl transition duration-200 shadow-lg shadow-emerald-950/30 hover:-translate-y-0.5 active:translate-y-0"
          >
            <PlusCircle size={18} />
            <span>+ Add New Crop Listing</span>
          </button>
          <button
            onClick={() => onNavigate && onNavigate('orders')}
            className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-4 py-3 rounded-xl transition duration-200 border border-white/20 backdrop-blur-sm"
          >
            <span>View Pending Orders</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
