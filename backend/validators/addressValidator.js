const { z } = require('zod');

const createAddressSchema = z.object({
  receiverName: z.string().min(1, 'Receiver name is required').trim(),
  phoneNumber: z.string().min(1, 'Phone number is required').trim(),
  street: z.string().min(1, 'Street is required').trim(),
  city: z.string().min(1, 'City is required').trim(),
  district: z.string().min(1, 'District is required').trim(),
  province: z.string().min(1, 'Province is required').trim(),
  postalCode: z.string().min(1, 'Postal code is required').trim(),
  isDefault: z.boolean().optional()
}).strict();

// Partial so the "Set as Default" quick action can send just { isDefault: true }
// without resubmitting the whole address — but still rejects an empty body.
const updateAddressSchema = createAddressSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field is required' }
);

module.exports = { createAddressSchema, updateAddressSchema };
