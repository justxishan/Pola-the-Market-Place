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

// Phase 1 / Step 2 (Cancel Order). Reason is optional — CancelOrderModal.jsx
// always sends one of its preset reasons or free text, but we don't want to
// hard-require it at the API layer in case another client calls this later.
const cancelOrderSchema = z.object({
  reason: z.string().trim().max(300, 'Reason must be 300 characters or fewer').optional()
});

// Batch 2 — farmer rejecting an order. Unlike the customer's cancelOrder,
// a reason here is required: the customer is on the receiving end of a
// rejection they didn't ask for, so they should always be told why.
const rejectOrderSchema = z.object({
  reason: z.string().trim().min(1, 'A reason is required when rejecting an order').max(300, 'Reason must be 300 characters or fewer')
});

module.exports = { placeOrderSchema, cancelOrderSchema, rejectOrderSchema };
