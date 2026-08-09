import React, { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { farms, products } from '../../../data/marketplaceMockData';
import FarmerProfileHeader from '../components/farmer-profile/FarmerProfileHeader';
import FarmerProductGrid from '../components/farmer-profile/FarmerProductGrid';

export default function FarmerProfilePage({
  farmId,
  onBack,
  onAdd,
  onOpenProduct,
  wishlistIds = [],
  onToggleWishlist = () => {},
  followedFarmIds = [],
  onToggleFollow = () => {},
  onMessageFarmer = () => {},
}) {
  const farm = useMemo(() => farms.find((f) => f.id === farmId), [farmId]);
  const farmProducts = useMemo(() => products.filter((p) => p.farmId === farmId), [farmId]);

  if (!farm) {
    return (
      <div className="text-center py-16 text-slate-400 text-sm">
        Farm not found.{' '}
        <button onClick={onBack} className="text-emerald-700 font-semibold hover:underline">
          Back to Marketplace
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-emerald-700"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <FarmerProfileHeader
        farm={farm}
        isFollowing={followedFarmIds.includes(farm.id)}
        onToggleFollow={() => onToggleFollow(farm.id)}
        onMessageFarmer={() => onMessageFarmer(farm.id)}
      />

      <div className="space-y-3">
        <h2 className="text-lg font-black text-slate-900">Products from {farm.name}</h2>
        <FarmerProductGrid
          products={farmProducts}
          onAdd={onAdd}
          onOpen={onOpenProduct}
          wishlistIds={wishlistIds}
          onToggleWishlist={onToggleWishlist}
        />
      </div>
    </div>
  );
}
