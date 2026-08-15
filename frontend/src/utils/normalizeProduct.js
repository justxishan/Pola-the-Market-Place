// Phase 1 / Step 5 (Wishlist). Extracted from useProducts.js so
// GET /customer/wishlist's populated Product docs can be shaped into the
// same UI-ready product object as the marketplace list — WishlistGrid /
// ProductCard shouldn't need to know which source a product came from.
export const normalizeProduct = (p) => ({
  id: p._id,
  name: p.productName,
  emoji: '🌿',
  price: p.unitPrice,
  unit: p.unit,
  organic: p.organic,
  category: (p.categoryId?.categoryName || '').toLowerCase(),
  farmId: p.farmerId?._id,
  farmName: p.farmerId?.farmName,
  // Phase 1 / Step 6 (Reviews): was hardcoded to 0, which silently broke
  // FilterSidebar.jsx's minRating filter. Now reads the real fields kept in
  // sync by Review's post-save hook (see backend/models/Review.js).
  rating: p.averageRating || 0,
  reviewCount: p.reviewCount || 0,
  stock: p.quantityAvailable,
});
