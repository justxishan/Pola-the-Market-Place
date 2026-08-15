const { z } = require('zod');

const createProductSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  productName: z.string().min(2, 'Product name is required').trim(),
  description: z.string().optional(),
  unitPrice: z.number().positive('Price must be greater than 0'),
  unit: z.string().min(1, 'Unit is required'),
  organic: z.boolean().optional(),
  harvestDate: z.string().optional(),
  expiryDate: z.string().optional(),
  images: z.array(z.string()).optional(),
  quantityAvailable: z.number().min(0, 'Quantity cannot be negative'),
  // Batch 3 / item 4 — farmer-settable, defaults to 10 on the schema itself
  // (models/Product.js) if omitted here.
  lowStockThreshold: z.number().min(0, 'Threshold cannot be negative').optional()
});

const updateProductSchema = createProductSchema.partial();

// Batch 3 / item 2. Exactly one of `delta` (relative adjustment, signed) or
// `quantity` (absolute set) must be provided — never both, never neither.
// `reason` defaults to 'manual' in productService.adjustStock if omitted;
// 'order'/'cancellation' are written internally by orderService and are
// deliberately NOT exposed here, so a farmer can't mislabel a manual
// adjustment as order-driven in the audit trail.
const adjustStockSchema = z.object({
  delta: z.number().int('Delta must be a whole number').optional(),
  quantity: z.number().int('Quantity must be a whole number').min(0, 'Quantity cannot be negative').optional(),
  reason: z.enum(['manual', 'spoilage']).optional()
}).refine(
  (data) => (data.delta !== undefined) !== (data.quantity !== undefined),
  { message: 'Provide exactly one of delta or quantity' }
);

// Batch 4 / item 2 (delete variant). The actual image file is added via
// multipart upload (POST /:id/images), so there's no createSchema-style
// body for that route — but removing one identifies it by its stored URL.
const deleteImageSchema = z.object({
  imageUrl: z.string().min(1, 'imageUrl is required')
}).strict();

// Batch 4 / item 2 (reorder variant). Just the new order of the existing
// image URLs — productService.reorderProductImages rejects any payload
// that isn't an exact permutation of the product's current image set, so
// this schema only needs to guarantee "a non-empty array of strings".
const reorderImagesSchema = z.object({
  images: z.array(z.string().min(1)).min(1, 'At least one image URL is required')
}).strict();

module.exports = {
  createProductSchema,
  updateProductSchema,
  adjustStockSchema,
  deleteImageSchema,
  reorderImagesSchema
};
