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
  quantityAvailable: z.number().min(0, 'Quantity cannot be negative')
});

const updateProductSchema = createProductSchema.partial();

module.exports = { createProductSchema, updateProductSchema };
