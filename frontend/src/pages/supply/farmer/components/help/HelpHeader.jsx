import React from 'react';
import { Search, HelpCircle } from 'lucide-react';

export function HelpHeader({ searchQuery, setSearchQuery }) {
  return (
    <div className="bg-[#002E23] text-white p-6 sm:p-8 rounded-2xl shadow-xl relative overflow-hidden space-y-6">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 max-w-2xl space-y-2">
        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-extrabold text-[10px] uppercase tracking-wider rounded-lg">
          Farmer Support Hub
        </span>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Help & Support</h1>
        <p className="text-slate-300 text-xs sm:text-sm font-medium">
          Need assistance? We're here to help you manage your harvests, orders, and payouts effortlessly.
        </p>
      </div>

      {/* Global Instant Search Bar */}
      <div className="relative z-10 max-w-2xl">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search help articles, FAQs, order guidelines, and payout policies..."
            className="w-full pl-11 pr-4 py-3 bg-white/90 backdrop-blur-md border border-white/20 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white focus:outline-none shadow-lg transition"
          />
        </div>
      </div>
    </div>
  );
}

export default HelpHeader;