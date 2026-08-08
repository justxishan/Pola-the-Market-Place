import React, { useState, useMemo } from 'react';
import { Search, Sprout } from 'lucide-react';
import { products } from '../../../data/marketplaceMockData';
import CategoryPills from '../components/CategoryPills';
import ProductCard from '../components/ProductCard';

export default function Marketplace({ onAdd, onOpenProduct }) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = category === 'all' || p.category === category;
      const matchesQuery = p.name.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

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

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for tomatoes, rice, cinnamon..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-md text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none shadow-sm"
        />
      </div>

      {/* Categories */}
      <CategoryPills active={category} onSelect={setCategory} />

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400 text-sm">
          No products match your search.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={onAdd}
              onOpen={onOpenProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}