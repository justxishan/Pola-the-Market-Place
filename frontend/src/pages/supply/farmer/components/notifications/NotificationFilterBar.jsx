import React from 'react';
import { Search, Filter, X, CheckCheck, Archive, Trash2 } from 'lucide-react';
import { CATEGORY_TABS } from './useNotificationLogic';

export default function NotificationFilterBar({
  selectedTab,
  setSelectedTab,
  categoryCounts,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  selectedIds,
  handleBulkMarkRead,
  handleBulkArchive,
  handleBulkDelete,
  handleResetFilters
}) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      {/* Scrollable Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-b border-slate-100">
        {CATEGORY_TABS.map((cat) => {
          const count = categoryCounts[cat] || 0;
          const isActive = selectedTab === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedTab(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 shrink-0 ${
                isActive
                  ? 'bg-[#00875A] text-white shadow-md shadow-emerald-700/20'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{cat}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Bar & Secondary Dropdowns */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by keyword, module, or notification ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl shrink-0">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Unread">Unread Only</option>
              <option value="Read">Read Only</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl shrink-0">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          {(statusFilter !== 'All' || priorityFilter !== 'All' || searchQuery) && (
            <button
              onClick={handleResetFilters}
              className="text-rose-600 font-bold text-[11px] hover:underline shrink-0 px-2"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Bulk Quick Actions Toolbar */}
      {selectedIds.length > 0 && (
        <div className="bg-emerald-900 text-white p-3 rounded-xl flex items-center justify-between text-xs animate-in fade-in duration-200">
          <span className="font-bold">
            {selectedIds.length} item{selectedIds.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBulkMarkRead}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg font-semibold transition flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Mark Read
            </button>
            <button
              onClick={handleBulkArchive}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg font-semibold transition flex items-center gap-1"
            >
              <Archive className="w-3.5 h-3.5" /> Archive
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-2.5 py-1 bg-rose-500/30 hover:bg-rose-500/50 text-rose-200 rounded-lg font-semibold transition flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}