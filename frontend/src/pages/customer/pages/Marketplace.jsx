import React, { useState, useMemo } from 'react';
import { Sprout, SlidersHorizontal, X } from 'lucide-react';
import useProducts from '../../../hooks/useProducts';
import { getActivePromotions } from '../../../data/dealsMockData';
import CategoryPills from '../components/CategoryPills';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/marketplace/SearchBar';
import FilterSidebar, { DEFAULT_FILTERS } from '../components/marketplace/FilterSidebar';
import DealCard from '../components/deals/DealCard';

export default function Marketplace({ onAdd, onOpenProduct, wishlistIds = [], onToggleWishlist = () => {}, onOpenFarmerProfile, onOpenDeals = () => {} }) {
  const activePromotions = getActivePromotions();
  const { products, loading, error } = useProducts();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const min = filters.minPrice !== '' ? Number(filters.minPrice) : null;
    const max = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;

    let result = products.filter((p) => {
      const matchesCategory = category === 'all' || p.category === category;
      const matchesQuery = p.name.toLowerCase().includes(query.toLowerCase());
      const matchesMin = min === null || p.price >= min;
      const matchesMax = max === null || p.price <= max;
      const matchesOrganic = !filters.organicOnly || p.organic;
      const matchesFarmer = filters.farmIds.length === 0 || filters.farmIds.includes(p.farmId);
      const matchesRating = p.rating >= filters.minRating;
      return (
        matchesCategory && matchesQuery && matchesMin && matchesMax &&
        matchesOrganic && matchesFarmer && matchesRating
      );
    });

    if (filters.sort === 'price-asc') result = [...result].sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price-desc') result = [...result].sort((a, b) => b.price - a.price);
    else if (filters.sort === 'rating-desc') result = [...result].sort((a, b) => b.rating - a.rating);

    return result;
  }, [products, category, query, filters]);

  const activeFilterCount =
    (filters.minPrice !== '' ? 1 : 0) +
    (filters.maxPrice !== '' ? 1 : 0) +
    (filters.organicOnly ? 1 : 0) +
    filters.farmIds.length +
    (filters.minRating > 0 ? 1 : 0);

  if (loading) {
    return <div className="text-center text-sm text-slate-500 py-16">Loading products…</div>;
  }
  if (error) {
    return <div className="text-center text-sm text-red-600 py-16">{error}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#002E23] via-[#004D3B] to-[#00875A] rounded-2xl p-6 md:p-8 text-white shadow-xl border border-emerald-700/40">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Sprout size={220} className="text-white" />
        </div>
        <div className="relative z-10 max-w-xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 rounded-full text-xs font-semibold text-emerald-300 border border-emerald-400/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Fresh from Sri Lankan farms
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Buy direct from the farm 🌾
          </h1>
          <p className="text-emerald-100/90 text-sm leading-relaxed">
            Skip the middleman — order fresh produce straight from verified farmers near you.
          </p>
        </div>
      </div>

      {/* Deals strip */}
      {activePromotions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Deals happening now</p>
            <button onClick={onOpenDeals} className="text-xs font-semibold text-emerald-700 hover:underline">
              See all deals
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1">
            {activePromotions.map((promotion) => (
              <DealCard key={promotion.id} promotion={promotion} variant="compact" onShopNow={onOpenDeals} />
            ))}
          </div>
        </div>
      )}

      {/* Search + Filter toggle */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <SearchBar onSearch={setQuery} />
        </div>
        <button
          onClick={() => setFiltersOpen(true)}
          className="lg:hidden relative shrink-0 flex items-center gap-1.5 px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-600 text-sm font-semibold shadow-sm"
        >
          <SlidersHorizontal size={16} />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Categories */}
      <CategoryPills active={category} onSelect={setCategory} />

      <div className="grid lg:grid-cols-[240px_1fr] gap-6 items-start">
        {/* Desktop sidebar */}
        <div className="hidden lg:block sticky top-24">
          <FilterSidebar filters={filters} onChange={setFilters} />
        </div>

        {/* Mobile filter drawer */}
        {filtersOpen && (
          <>
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden" onClick={() => setFiltersOpen(false)} />
            <div className="fixed top-0 right-0 h-screen w-full max-w-xs bg-slate-50 z-50 shadow-2xl overflow-y-auto p-4 lg:hidden">
              <div className="flex items-center justify-between mb-3">
                <p className="font-bold text-slate-800 text-sm">Filters</p>
                <button onClick={() => setFiltersOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500">
                  <X size={18} />
                </button>
              </div>
              <FilterSidebar filters={filters} onChange={setFilters} />
              <button
                onClick={() => setFiltersOpen(false)}
                className="w-full mt-4 bg-[#00875A] hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md transition"
              >
                Show {filtered.length} results
              </button>
            </div>
          </>
        )}

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            No products match your search.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={onAdd}
                onOpen={onOpenProduct}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={() => onToggleWishlist(product.id)}
                onOpenFarmerProfile={onOpenFarmerProfile}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
