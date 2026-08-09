
import { products } from './marketplaceMockData';

// Customer-facing mirror of the admin Promotion entity (see adminMockData.js /
// PromotionFormModal.jsx), scoped down to what the storefront needs: which
// products a promo applies to, and its discount math. `theme` only drives
// DealCard's color accent.
export const promotions = [
  {
    id: 'promo1',
    title: 'Vesak Harvest Sale',
    subtitle: 'Fresh picks at a blessed price',
    discountType: 'Percentage',
    discountValue: 15,
    startDate: '2026-08-01',
    endDate: '2026-08-15',
    productIds: ['p1', 'p6', 'p3'],
    theme: 'emerald',
  },
  {
    id: 'promo2',
    title: 'New Farmer Spotlight',
    subtitle: 'Support Jaffna Organic Produce Co.',
    discountType: 'Fixed',
    discountValue: 100,
    startDate: '2026-08-10',
    endDate: '2026-08-31',
    productIds: ['p3'],
    theme: 'amber',
  },
  {
    id: 'promo3',
    title: 'Spice Cabinet Restock',
    subtitle: 'Stock up on pure Ceylon cinnamon',
    discountType: 'Percentage',
    discountValue: 20,
    startDate: '2026-08-01',
    endDate: '2026-08-20',
    productIds: ['p5'],
    theme: 'rose',
  },
];

export function isPromotionActive(promo, now = new Date()) {
  if (!promo?.startDate || !promo?.endDate) return false;
  const start = new Date(promo.startDate);
  const end = new Date(promo.endDate);
  end.setHours(23, 59, 59, 999);
  return now >= start && now <= end;
}

export function getActivePromotions(now = new Date()) {
  return promotions.filter((p) => isPromotionActive(p, now));
}

export function getDiscountedPrice(product, promo) {
  if (!product || !promo) return product?.price ?? 0;
  const raw =
    promo.discountType === 'Percentage'
      ? product.price * (1 - promo.discountValue / 100)
      : product.price - promo.discountValue;
  return Math.max(0, Math.round(raw));
}

// First active promo touching this product (mock data has no overlaps).
export function getPromotionForProduct(productId, now = new Date()) {
  return getActivePromotions(now).find((p) => p.productIds.includes(productId)) || null;
}

export function getPromotionProducts(promo) {
  if (!promo) return [];
  return promo.productIds.map((id) => products.find((p) => p.id === id)).filter(Boolean);
}

export function daysRemaining(promo, now = new Date()) {
  const end = new Date(promo.endDate);
  end.setHours(23, 59, 59, 999);
  return Math.max(0, Math.ceil((end - now) / (1000 * 60 * 60 * 24)));
}
