import React from 'react';
import { RotateCcw } from 'lucide-react';
import { farms } from '../../../../data/marketplaceMockData';

export const SORT_OPTIONS = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'rating-desc', label: 'Rating: High to Low' },
];

export const DEFAULT_FILTERS = {
  minPrice: '',
  maxPrice: '',
  organicOnly: false,
  farmIds: [],
  minRating: 0,
  sort: 'relevance',
};

export default function FilterSidebar({ filters, onChange }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  const toggleFarm = (farmId) => {
    set({
      farmIds: filters.farmIds.includes(farmId)
        ? filters.farmIds.filter((id) => id !== farmId)
        : [...filters.farmIds, farmId],
    });
  };

  return (
    <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-4 space-y-5 text-xs">
      <div className="flex items-center justify-between">
        <p className="font-bold text-slate-800 text-sm">Filters</p>
        <button
          onClick={() => onChange(DEFAULT_FILTERS)}
          className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-emerald-600"
        >
          <RotateCcw size={11} /> Reset
        </button>
      </div>

      {/* Sort */}
      <div>
        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Sort By</label>
        <select
          value={filters.sort}
          onChange={(e) => set({ sort: e.target.value })}
          className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          {SORT_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Price Range (LKR)</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(e) => set({ minPrice: e.target.value })}
            placeholder="Min"
            className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          <span className="text-slate-300">–</span>
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(e) => set({ maxPrice: e.target.value })}
            placeholder="Max"
            className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
      </div>

      {/* Organic */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={filters.organicOnly}
          onChange={(e) => set({ organicOnly: e.target.checked })}
          className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
        />
        <span className="font-semibold text-slate-600">Organic only</span>
      </label>

      {/* Min Rating */}
      <div>
        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Minimum Rating</label>
        <select
          value={filters.minRating}
          onChange={(e) => set({ minRating: Number(e.target.value) })}
          className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value={0}>Any rating</option>
          <option value={4}>4.0 & up</option>
          <option value={4.5}>4.5 & up</option>
        </select>
      </div>

      {/* Farmer */}
      <div>
        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Farmer</label>
        <div className="space-y-1.5">
          {farms.map((farm) => (
            <label key={farm.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.farmIds.includes(farm.id)}
                onChange={() => toggleFarm(farm.id)}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
              />
              <span className="text-slate-600 leading-tight">{farm.name}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
