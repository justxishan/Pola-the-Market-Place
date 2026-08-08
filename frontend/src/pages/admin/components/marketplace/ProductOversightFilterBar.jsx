import React from 'react';
import { Search } from 'lucide-react';

export default function ProductOversightFilterBar({ searchQuery, setSearchQuery, selectedStatus, setSelectedStatus }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-2.5">
      <div className="relative flex-1">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search product or farmer..."
          className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>
      <select
        value={selectedStatus}
        onChange={(e) => setSelectedStatus(e.target.value)}
        className="text-xs font-bold px-3 py-2.5 rounded-xl border border-slate-200 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
      >
        <option value="All">All Status</option>
        <option value="Active">Active</option>
        <option value="Removed">Removed</option>
      </select>
    </div>
  );
}