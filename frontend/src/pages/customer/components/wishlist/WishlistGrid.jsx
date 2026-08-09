import React from 'react';
import ProductCard from '../ProductCard';

export default function WishlistGrid({ products, wishlistIds, onToggleWishlist, onAdd, onOpen, onOpenFarmerProfile }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAdd={onAdd}
          onOpen={onOpen}
          isWishlisted={wishlistIds.includes(product.id)}
          onToggleWishlist={() => onToggleWishlist(product.id)}
          onOpenFarmerProfile={onOpenFarmerProfile}
        />
      ))}
    </div>
  );
}
