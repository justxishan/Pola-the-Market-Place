import React from 'react';
import { HeartOff } from 'lucide-react';
import { products } from '../../../data/marketplaceMockData';
import WishlistGrid from '../components/wishlist/WishlistGrid';

export default function WishlistPage({ wishlistIds, onToggleWishlist, onAdd, onOpenProduct, onNavigateShop, onOpenFarmerProfile }) {
  const wishlisted = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">My Wishlist</h1>
        <p className="text-sm text-slate-500">Products you've saved for later.</p>
      </div>

      {wishlisted.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-24 gap-3 text-slate-400">
          <HeartOff size={40} />
          <p className="text-sm font-medium">Your wishlist is empty</p>
          <button
            onClick={onNavigateShop}
            className="mt-2 bg-[#00875A] hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition"
          >
            Browse Marketplace
          </button>
        </div>
      ) : (
        <WishlistGrid
          products={wishlisted}
          wishlistIds={wishlistIds}
          onToggleWishlist={onToggleWishlist}
          onAdd={onAdd}
          onOpen={onOpenProduct}
          onOpenFarmerProfile={onOpenFarmerProfile}
        />
      )}
    </div>
  );
}
