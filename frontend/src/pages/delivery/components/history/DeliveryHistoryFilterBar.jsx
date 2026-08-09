import React from 'react';
import { Search, X, Star } from 'lucide-react';

export default function DeliveryHistoryFilterBar({ searchQuery, setSearchQuery, minRating, setMinRating }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
      <div className="relative w-full">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search order ID or customer name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
            <X size={14} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
        <span className="font-bold text-slate-400 flex items-center gap-1 text-[11px] uppercase mr-1">
          <Star size={12} /> Min Rating:
        </span>
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 focus:outline-none"
        >
          <option value={0}>Any Rating</option>
          <option value={5}>5 Stars</option>
          <option value={4}>4+ Stars</option>
          <option value={3}>3+ Stars</option>
        </select>

        {minRating > 0 && (
          <button onClick={() => setMinRating(0)} className="text-rose-600 hover:underline font-bold text-[11px] ml-auto">
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}