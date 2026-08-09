const { z } = require('zod');

const addressSchema = z.object({
  receiverName: z.string().min(1, 'Receiver name is required').trim(),
  street: z.string().min(1, 'Street is required').trim(),
  city: z.string().min(1, 'City is required').trim(),
  district: z.string().min(1, 'District is required').trim(),
  province: z.string().min(1, 'Province is required').trim(),
  postalCode: z.string().min(1, 'Postal code is required').trim()
});

const orderItemInputSchema = z.object({
  productId: z.string().min(1, 'productId is required'),
  quantity: z.number().int().positive('Quantity must be at least 1')
});

const placeOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1, 'Order must contain at least one item'),
  deliveryAddress: addressSchema,
  paymentMethod: z.enum(['COD', 'Card']).optional(),
  notes: z.string().optional()
});

module.exports = { placeOrderSchema };
