import React from 'react';
import { PackageSearch } from 'lucide-react';
import ProductCard from '../ProductCard';

export default function FarmerProductGrid({ products, onAdd, onOpen, wishlistIds = [], onToggleWishlist = () => {} }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400 text-sm flex flex-col items-center gap-2">
        <PackageSearch size={28} />
        This farm has no products listed right now.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAdd={onAdd}
          onOpen={onOpen}
          isWishlisted={wishlistIds.includes(product.id)}
          onToggleWishlist={() => onToggleWishlist(product.id)}
        />
      ))}
    </div>
  );
}
