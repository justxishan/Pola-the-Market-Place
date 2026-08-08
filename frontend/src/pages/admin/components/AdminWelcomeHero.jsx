import React from 'react';
import { ShieldCheck, AlertTriangle, TrendingUp } from 'lucide-react';

export default function AdminWelcomeHero({ adminName = "Dilani", onNavigate }) {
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
            <span className="font-bold text-white">6 farmer verifications</span> and{' '}
            <span className="font-bold text-amber-300">3 open disputes</span> need your attention today.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-red-200">
            <div className="flex items-center gap-1.5 bg-red-950/40 px-3 py-1.5 rounded-lg border border-red-800/50">
              <TrendingUp size={14} className="text-emerald-400" /> Platform GMV Today: <strong className="text-white">LKR 1,240,500</strong>
            </div>
            <div className="flex items-center gap-1.5 bg-red-950/40 px-3 py-1.5 rounded-lg border border-red-800/50">
              <AlertTriangle size={14} className="text-amber-400" /> Pending Approvals: <strong className="text-white">9</strong>
            </div>
          </div>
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
