import React from 'react';
import { Star, Leaf, Plus } from 'lucide-react';
import { farms, formatLKR } from '../../../data/marketplaceMockData';

export default function ProductCard({ product, onAdd, onOpen }) {
  const farm = farms.find((f) => f.id === product.farmId);

  return (
    <div className="group bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
      <button
        onClick={() => onOpen(product)}
        className="relative h-32 w-full bg-gradient-to-br from-emerald-50 to-slate-100 flex items-center justify-center text-5xl"
      >
        {product.emoji}
        {product.organic && (
          <span className="absolute top-2 left-2 flex items-center gap-1 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            <Leaf size={10} /> Organic
          </span>
        )}
      </button>

      <div className="p-3.5 flex flex-col gap-1.5 flex-1">
        <button onClick={() => onOpen(product)} className="text-left">
          <h3 className="text-sm font-bold text-slate-800 leading-tight line-clamp-2">
            {product.name}
          </h3>
        </button>
        <p className="text-[11px] text-slate-500 truncate">{farm?.name}</p>

        <div className="flex items-center gap-1 text-[11px] text-slate-500">
          <Star size={11} className="text-amber-400 fill-amber-400" />
          <span className="font-semibold text-slate-700">{product.rating}</span>
        </div>

        <div className="mt-auto pt-2 flex items-center justify-between">
          <div>
            <span className="text-sm font-black text-slate-900">{formatLKR(product.price)}</span>
            <span className="text-[10px] text-slate-500"> / {product.unit}</span>
          </div>
          <button
            onClick={() => onAdd(product.id)}
            className="w-8 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm transition active:scale-95"
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}