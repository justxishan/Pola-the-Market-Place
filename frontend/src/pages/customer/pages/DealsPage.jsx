
import React, { useRef } from 'react';
import { Tag, Star, Leaf, Plus } from 'lucide-react';
import { farms, formatLKR } from '../../../data/marketplaceMockData';
import { getActivePromotions, getPromotionProducts, getDiscountedPrice } from '../../../data/dealsMockData';
import DealCard from '../components/deals/DealCard';
import WishlistButton from '../components/wishlist/WishlistButton';

// Same footprint as ProductCard, but with a struck-through original price and
// the promo's discounted price — kept local to this page since ProductCard
// itself has no discount prop (out of scope for this step).
function DealProductTile({ product, promotion, onAdd, onOpen, isWishlisted, onToggleWishlist }) {
  const farm = farms.find((f) => f.id === product.farmId);
  const discounted = getDiscountedPrice(product, promotion);

  return (
    <div className="group bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
      <div className="relative h-32 w-full bg-gradient-to-br from-emerald-50 to-slate-100">
        <button onClick={() => onOpen(product)} className="absolute inset-0 flex items-center justify-center text-5xl">
          {product.emoji}
        </button>
        {product.organic && (
          <span className="absolute top-2 left-2 flex items-center gap-1 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full pointer-events-none">
            <Leaf size={10} /> Organic
          </span>
        )}
        <WishlistButton active={isWishlisted} onToggle={onToggleWishlist} size={13} className="absolute top-2 right-2 w-7 h-7" />
      </div>

      <div className="p-3.5 flex flex-col gap-1.5 flex-1">
        <button onClick={() => onOpen(product)} className="text-left">
          <h3 className="text-sm font-bold text-slate-800 leading-tight line-clamp-2">{product.name}</h3>
        </button>
        <p className="text-[11px] text-slate-500 truncate">{farm?.name}</p>
        <div className="flex items-center gap-1 text-[11px] text-slate-500">
          <Star size={11} className="text-amber-400 fill-amber-400" />
          <span className="font-semibold text-slate-700">{product.rating}</span>
        </div>

        <div className="mt-auto pt-2 flex items-center justify-between">
          <div>
            <span className="text-sm font-black text-rose-600">{formatLKR(discounted)}</span>
            <span className="text-[10px] text-slate-400 line-through ml-1">{formatLKR(product.price)}</span>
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

export default function DealsPage({ onAdd, onOpenProduct, wishlistIds = [], onToggleWishlist = () => {} }) {
  const sectionRefs = useRef({});
  const activePromotions = getActivePromotions();

  const scrollToPromo = (promotion) => {
    sectionRefs.current[promotion.id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <Tag size={22} className="text-emerald-600" /> Deals & Promotions
        </h1>
        <p className="text-sm text-slate-500">Limited-time discounts straight from our farmers.</p>
      </div>

      {activePromotions.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-24 gap-3 text-slate-400">
          <Tag size={40} />
          <p className="text-sm font-medium">No active deals right now — check back soon.</p>
        </div>
      ) : (
        activePromotions.map((promotion) => {
          const promoProducts = getPromotionProducts(promotion);
          return (
            <section key={promotion.id} ref={(el) => (sectionRefs.current[promotion.id] = el)} className="space-y-4 scroll-mt-24">
              <DealCard promotion={promotion} variant="full" onShopNow={scrollToPromo} />
              {promoProducts.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                  {promoProducts.map((product) => (
                    <DealProductTile
                      key={product.id}
                      product={product}
                      promotion={promotion}
                      onAdd={onAdd}
                      onOpen={onOpenProduct}
                      isWishlisted={wishlistIds.includes(product.id)}
                      onToggleWishlist={() => onToggleWishlist(product.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}
