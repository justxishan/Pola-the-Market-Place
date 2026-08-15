import API from './axios';

// Batch 0 (Frontend Wiring Plan) — backs Batch 4 (CustomerReviewsSection.jsx).
// Mirrors backend Batch 5 (Review Responses). `fetchProductReviews` and
// `createReview` already exist in products.js for the customer-facing side —
// this file only adds the farmer's response action, kept separate rather than
// growing products.js further with a farmer-only concern.

export const respondToReview = async (productId, reviewId, comment) => {
  const { data } = await API.post(`/products/${productId}/reviews/${reviewId}/response`, { comment });
  return data.review || data;
};
