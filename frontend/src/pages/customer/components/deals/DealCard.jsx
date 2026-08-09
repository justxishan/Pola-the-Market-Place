
import React from 'react';
import { Tag, Clock, ArrowRight } from 'lucide-react';
import { daysRemaining } from '../../../../data/dealsMockData';

// Keyed by promotion.theme. Kept as discrete class strings (no runtime string
// splitting) so a typo here can't silently produce a broken className.
const THEME = {
  emerald: {
    gradient: 'from-[#002E23] via-[#004D3B] to-[#00875A]',
    border: 'border-emerald-700/40',
    badge: 'bg-emerald-500/20 border-emerald-400/30 text-emerald-100',
  },
  amber: {
    gradient: 'from-[#3a2600] via-[#5c3d00] to-[#a86b00]',
    border: 'border-amber-700/40',
    badge: 'bg-amber-500/20 border-amber-400/30 text-amber-100',
  },
  rose: {
    gradient: 'from-[#3a0c1f] via-[#5c1230] to-[#a8265a]',
    border: 'border-rose-700/40',
    badge: 'bg-rose-500/20 border-rose-400/30 text-rose-100',
  },
};

function discountLabel(promo) {
  return promo.discountType === 'Percentage' ? `${promo.discountValue}% OFF` : `LKR ${promo.discountValue} OFF`;
}

/**
 * variant="compact"  -> small horizontal-scroll chip for the Marketplace banner strip
 * variant="full"     -> full-width hero card used on DealsPage
 */
export default function DealCard({ promotion, variant = 'full', onShopNow }) {
  const theme = THEME[promotion.theme] || THEME.emerald;
  const remaining = daysRemaining(promotion);
  const timeLabel = remaining > 0 ? `${remaining} day${remaining === 1 ? '' : 's'} left` : 'Ends today';

  if (variant === 'compact') {
    return (
      <button
        onClick={() => onShopNow?.(promotion)}
        className={`shrink-0 relative overflow-hidden bg-gradient-to-br ${theme.gradient} rounded-xl px-4 py-3 text-left text-white shadow-md border ${theme.border} min-w-[200px] hover:-translate-y-0.5 transition`}
      >
        <span className={`inline-flex items-center gap-1 ${theme.badge} border text-[10px] font-bold px-2 py-0.5 rounded-full mb-1.5`}>
          <Tag size={10} /> {discountLabel(promotion)}
        </span>
        <p className="text-sm font-bold leading-tight">{promotion.title}</p>
        <p className="text-[11px] text-white/70 mt-0.5">{timeLabel}</p>
      </button>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${theme.gradient} rounded-2xl p-6 text-white shadow-xl border ${theme.border}`}>
      <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
        <Tag size={160} className="text-white" />
      </div>
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-md space-y-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${theme.badge}`}>
            <Tag size={12} /> {discountLabel(promotion)}
          </span>
          <h3 className="text-xl md:text-2xl font-extrabold tracking-tight">{promotion.title}</h3>
          {promotion.subtitle && <p className="text-white/80 text-sm">{promotion.subtitle}</p>}
          <p className="flex items-center gap-1.5 text-[11px] text-white/60 font-medium">
            <Clock size={12} /> {timeLabel}
          </p>
        </div>
        <button
          onClick={() => onShopNow?.(promotion)}
          className="shrink-0 inline-flex items-center gap-1.5 bg-white text-slate-900 font-bold text-sm px-5 py-2.5 rounded-xl shadow-md hover:bg-slate-100 transition"
        >
          Shop Now <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
