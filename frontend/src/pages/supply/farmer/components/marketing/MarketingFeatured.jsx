import React from 'react';
import { Star, Sparkles, Plus, CheckCircle2 } from 'lucide-react';

export function MarketingFeatured() {
  const featured = [
    { id: '1', title: 'Top Featured on Homepage', badge: 'Homepage Banner', product: 'Mahaweli GAP Samba Rice', category: 'Paddy & Grains', status: 'Promoted' },
    { id: '2', title: 'Trending Product Slot', badge: 'Trending List', product: 'Nuwara Eliya Carrots', category: 'Vegetables', status: 'Promoted' },
    { id: '3', title: 'Organic Picks Spotlight', badge: 'Organic Section', product: 'Jaffna Red Onions (Organic)', category: 'Spices & Root', status: 'Promoted' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-slate-800">Featured & Promoted Products</h3>
          <p className="text-xs text-slate-500">Pin top crops to high-visibility sections on buyer marketplace</p>
        </div>
        <button className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm">
          <Plus size={16} /> Feature New Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {featured.map((f) => (
          <div key={f.id} className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-purple-100 text-purple-800">
              {f.badge}
            </span>
            <div>
              <h4 className="text-sm font-extrabold text-slate-900">{f.product}</h4>
              <p className="text-xs text-slate-400 mt-0.5">{f.category}</p>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 p-2 rounded-xl">
              <CheckCircle2 size={14} /> Active Placement
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MarketingFeatured;