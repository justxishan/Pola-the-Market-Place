import React from 'react';
import { Search, List, LayoutGrid, X } from 'lucide-react';

export default function ProductFilterBar({
  searchQuery, setSearchQuery,
  selectedCategory, setSelectedCategory,
  selectedStatus, setSelectedStatus,
  viewMode, setViewMode
}) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search by crop name or SKU..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400">
            <X size={14} />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
        >
          <option value="All">All Categories</option>
          <option value="Vegetables">Vegetables</option>
          <option value="Grains & Paddy">Grains & Paddy</option>
          <option value="Fruits">Fruits</option>
          <option value="Spices">Spices</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>

        <div className="flex border border-slate-200 bg-slate-100 rounded-xl p-0.5">
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition ${viewMode === 'table' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500'}`}
          >
            <List size={16} />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition ${viewMode === 'grid' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500'}`}
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}