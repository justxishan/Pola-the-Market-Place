const { z } = require('zod');

// Phase 1 / Step 6 (Reviews).
const createReviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  comment: z.string().trim().min(1, 'Comment is required').max(1000, 'Comment must be 1000 characters or fewer')
}).strict();

// Batch 5 / item 2. Body for POST /api/products/:id/reviews/:reviewId/response
// — just the farmer's reply text. Ownership (review's product belongs to
// this farmer) and the one-response-per-review rule are enforced in
// reviewService.respondToReview, not here.
const respondToReviewSchema = z.object({
  comment: z.string().trim().min(1, 'Response comment is required').max(1000, 'Response must be 1000 characters or fewer')
}).strict();

module.exports = { createReviewSchema, respondToReviewSchema };
