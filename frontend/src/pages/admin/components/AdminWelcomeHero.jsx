import React from 'react';
import { ShieldCheck } from 'lucide-react';

// Batch 10 (Admin Dashboard Home) — final glue pass, same shape as
// Delivery Batch 4's DeliveryWelcomeHero. `adminName` now arrives as a real
// prop from DashboardHome (pulled from AuthContext) — the "Admin" default
// here only ever shows for a split second before that prop lands, or if
// this component is ever rendered standalone in a test/story.
//
// Also dropped: the fabricated "6 farmer verifications and 3 open
// disputes" line and the "Platform GMV Today / Pending Approvals" info
// chips the old mock hardcoded. There's no backend endpoint for a
// same-day-only breakdown, and PlatformKpiOverview (rendered immediately
// below this component on the real dashboard) already shows the accurate
// real numbers it can derive — duplicating a second fetch here just to
// re-show a subset of the same data would be redundant, not wiring it.
// Same reasoning Delivery's DeliveryWelcomeHero.jsx and Farmer's
// WelcomeHero.jsx already applied.
export default function AdminWelcomeHero({ adminName = "Admin", onNavigate }) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#1A1A2E] via-[#2B1B3D] to-[#7A1F2B] rounded-2xl p-6 md:p-8 text-white shadow-xl border border-red-900/40">
      <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
        <ShieldCheck size={280} className="text-white" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-500/20 rounded-full text-xs font-semibold text-red-300 border border-red-400/30 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
            Pola Platform Control
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {getGreeting()}, {adminName}! 🛡️
          </h1>
          <p className="text-red-100/90 text-sm leading-relaxed">
            Here's the platform at a glance — check your KPIs below for today's queues and activity.
          </p>
        </div>

        <button
          onClick={() => onNavigate && onNavigate('verification')}
          className="shrink-0 bg-white text-[#1A1A2E] font-bold text-sm px-5 py-3 rounded-xl shadow-lg hover:bg-red-50 transition"
        >
          Review Approvals →
        </button>
      </div>
    </div>
  );
}
