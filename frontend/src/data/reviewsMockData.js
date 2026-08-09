// Flattened Review entity (reviewId, productId, customerId, rating, comment, createdAt) —
// customerName stored directly since the portal is single-customer/mock-data driven.
export const initialReviews = [
  {
    id: 'r1',
    productId: 'p1',
    customerName: 'Nadeesha K.',
    rating: 5,
    comment: 'Super fresh carrots, arrived crisp and clean. Will buy again.',
    createdAt: '2026-07-02T10:00:00.000Z',
  },
  {
    id: 'r2',
    productId: 'p1',
    customerName: 'Ruwan P.',
    rating: 4,
    comment: 'Good quality, though delivery was a day later than expected.',
    createdAt: '2026-07-10T14:30:00.000Z',
  },
  {
    id: 'r3',
    productId: 'p6',
    customerName: 'Sanduni W.',
    rating: 5,
    comment: 'Best tomatoes I have bought online — very ripe and juicy.',
    createdAt: '2026-06-28T09:15:00.000Z',
  },
];
