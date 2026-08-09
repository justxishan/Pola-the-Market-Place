import React from 'react';
import { Search, X, Filter, UserPlus } from 'lucide-react';

export default function UserFilterBar({
  searchQuery, setSearchQuery,
  selectedStatus, setSelectedStatus,
  activeTab,
  onCreateAdmin,
}) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-red-500 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>

        {activeTab === 'Admin' && (
          <button
            onClick={onCreateAdmin}
            className="px-3 py-2 bg-[#1A1A2E] hover:bg-[#2A2A45] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0 shadow-sm"
          >
            <UserPlus size={14} /> Create Admin
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
        <span className="font-bold text-slate-400 flex items-center gap-1 text-[11px] uppercase mr-1">
          <Filter size={12} /> Status:
        </span>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
          <option value="Suspended">Suspended</option>
        </select>

        {selectedStatus !== 'All' && (
          <button
            onClick={() => setSelectedStatus('All')}
            className="text-rose-600 hover:underline font-bold text-[11px] ml-auto"
          >
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}
