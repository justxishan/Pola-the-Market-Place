import React from 'react';
import { Heart } from 'lucide-react';

export default function WishlistButton({ active, onToggle, size = 14, className = '' }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onToggle(); }}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={active}
      className={`flex items-center justify-center rounded-full transition active:scale-95 ${
        active ? 'bg-rose-500 text-white shadow-sm' : 'bg-white/90 text-slate-400 hover:text-rose-500 shadow-sm'
      } ${className}`}
    >
      <Heart size={size} className={active ? 'fill-white' : ''} />
    </button>
  );
}