import React, { useState, useContext } from 'react';
import { ArrowLeft, Star, Leaf, BadgeCheck, MapPin, Minus, Plus, MessageCircle } from 'lucide-react';
import { farms, formatLKR } from '../../../data/marketplaceMockData';
import { CartContext } from '../../../context/CartContext';
import WishlistButton from '../components/wishlist/WishlistButton';
import ReviewList from '../components/reviews/ReviewList';
import ReviewForm from '../components/reviews/ReviewForm';

export default function ProductDetail({
  product,
  onBack,
  onAdd,
  isWishlisted = false,
  onToggleWishlist = () => {},
  reviews = [],
  // Phase 1 / Step 6 (Reviews): true while BuyerLayout's
  // refreshProductReviews is in flight for this product — avoids a flash of
  // "No reviews yet" before the real (possibly non-empty) list has loaded.
  reviewsLoading = false,
  onAddReview = () => {},
  customerName = 'You',
  onMessageFarmer = () => {},
  onOpenFarmerProfile = () => {},
}) {
  const [qty, setQty] = useState(1);
  const { orders } = useContext(CartContext);

  if (!product) {
    return (
      <div className="text-center py-16 text-slate-400 text-sm">
        No product selected.{' '}
        <button onClick={onBack} className="text-emerald-700 font-semibold hover:underline">
          Back to Marketplace
        </button>
      </div>
    );
  }

  const farm = farms.find((f) => f.id === product.farmId);
  // `reviews` is already scoped to this product by BuyerLayout's
  // refreshProductReviews (GET /products/:id/reviews) — no client-side
  // filter needed against a global list anymore.
  const productReviews = reviews;
  const alreadyReviewed = productReviews.some((r) => r.customerName === customerName);
  const isEligibleToReview = orders.some(
    (o) => o.status === 'delivered' && o.lines.some((l) => l.productId === product.id)
  );

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-emerald-700"
      >
        <ArrowLeft size={16} /> Back to Marketplace
      </button>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="relative bg-gradient-to-br from-emerald-50 to-slate-100 rounded-2xl border border-slate-200/80 flex items-center justify-center text-[9rem] h-72 md:h-full">
          {product.emoji}
          <WishlistButton
            active={isWishlisted}
            onToggle={onToggleWishlist}
            size={16}
            className="absolute top-3 right-3 w-9 h-9"
          />
        </div>

        <div className="space-y-4">
          <div>
            {product.organic && (
              <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full mb-2">
                <Leaf size={11} /> Organic
              </span>
            )}
            <h1 className="text-2xl font-black text-slate-900">{product.name}</h1>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-500">
              <Star size={14} className="text-amber-400 fill-amber-400" />
              <span className="font-semibold text-slate-700">{Number(product.rating).toFixed(1)}</span>
              <span>· {product.stock} {product.unit} in stock</span>
              {productReviews.length > 0 && <span>· {productReviews.length} review{productReviews.length > 1 ? 's' : ''}</span>}
            </div>
          </div>

          <div className="text-3xl font-black text-slate-900">
            {formatLKR(product.price)}
            <span className="text-sm font-medium text-slate-500"> / {product.unit}</span>
          </div>

          {/* Farm Card */}
          <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3">
            <button
              onClick={() => onOpenFarmerProfile(farm?.id)}
              className="w-11 h-11 rounded-xl bg-[#00875A] text-white flex items-center justify-center font-bold shadow-sm shrink-0"
            >
              {farm?.name?.[0] ?? 'P'}
            </button>
            <button onClick={() => onOpenFarmerProfile(farm?.id)} className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-bold text-slate-800 truncate hover:text-emerald-700 hover:underline">{farm?.name}</p>
                {farm?.verified && <BadgeCheck size={14} className="text-emerald-600 shrink-0" />}
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin size={11} /> {farm?.location} · {farm?.rating} ★ ({farm?.reviews} reviews)
              </p>
            </button>
            <button
              onClick={() => onMessageFarmer(farm?.id)}
              className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-xl transition shrink-0"
            >
              <MessageCircle size={13} /> <span className="hidden sm:inline">Message</span>
            </button>
          </div>

          {/* Quantity + Add to cart + Wishlist */}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex items-center gap-3 bg-slate-100 rounded-xl px-3 py-2">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <Minus size={14} />
              </button>
              <span className="text-sm font-bold w-6 text-center">{qty}</span>
              <button
                onClick={() => setQty((q) => q + 1)}
                className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              onClick={() => onAdd(product.id, qty)}
              className="flex-1 bg-[#00875A] hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md transition"
            >
              Add {qty} to Cart · {formatLKR(product.price * qty)}
            </button>
            <WishlistButton
              active={isWishlisted}
              onToggle={onToggleWishlist}
              size={18}
              className="w-12 h-12 border border-slate-200 shrink-0"
            />
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="pt-4 border-t border-slate-200/80 space-y-4 max-w-2xl">
        <h2 className="text-lg font-black text-slate-900">Reviews</h2>
        {reviewsLoading ? (
          <p className="text-sm text-slate-400 font-medium">Loading reviews…</p>
        ) : (
          <ReviewList reviews={productReviews} />
        )}
        {isEligibleToReview && !alreadyReviewed && (
          <ReviewForm onSubmit={(data) => onAddReview(product.id, data)} />
        )}
        {alreadyReviewed && (
          <p className="text-xs text-slate-400 font-medium">You've already reviewed this product.</p>
        )}
      </div>
    </div>
  );
}
