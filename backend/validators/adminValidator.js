const { z } = require('zod');

// PATCH /api/admin/farmers/:id/reject — same shape/limits as
// orderValidator.js's rejectOrderSchema (a required, bounded-length reason
// string), just for rejecting a farmer's verification instead of an order.
const rejectFarmerSchema = z.object({
  reason: z.string().trim().min(1, 'A reason is required when rejecting a verification').max(300, 'Reason must be 300 characters or fewer')
});

// Admin Portal Batch 6 — User Management.

// PATCH /api/admin/users/:id/status — 'Pending' deliberately excluded, same
// reasoning as adminService.setUserStatus's comment: it's a signup-flow
// state, not one an admin sets directly.
const setUserStatusSchema = z.object({
  status: z.enum(['Active', 'Suspended'], { errorMap: () => ({ message: "Status must be 'Active' or 'Suspended'" }) })
});

// POST /api/admin/users — same password policy the old public registration
// endpoint used to enforce (that schema, and its passwordRegex, were
// retired from authValidator.js in Auth Redesign Batch F9 — duplicated
// here rather than imported since this schema is otherwise a different,
// smaller shape: no confirmPassword/termsAccepted/role-specific data,
// since createAdmin always creates an Admin and always accepts the terms
// on the caller's behalf the same way seedAdmin.js's CLI bootstrap does).
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
const createAdminSchema = z.object({
  firstName: z.string().min(2, 'First name is required').trim(),
  lastName: z.string().min(2, 'Last name is required').trim(),
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  mobileNumber: z.string().regex(/^\+?[0-9]{7,15}$/, 'Invalid mobile number format'),
  password: z.string().regex(passwordRegex, 'Password must contain at least 8 characters, one uppercase, one lowercase, one number, and one special character'),
  department: z.string().trim().min(1).optional(),
  permissions: z.array(z.string().trim().min(1)).optional()
});

// Admin Portal Batch 7 — Marketplace Management.

// POST /api/admin/categories
const categorySchema = z.object({
  categoryName: z.string().trim().min(2, 'Category name is required').max(60, 'Category name must be 60 characters or fewer'),
  description: z.string().trim().max(300, 'Description must be 300 characters or fewer').optional(),
  image: z.string().trim().url('Image must be a valid URL').optional()
});

// PUT /api/admin/categories/:id — every field optional (a partial edit),
// but still validated with the same rules as creation when present.
const updateCategorySchema = categorySchema.partial();

// PATCH /api/admin/products/:id/remove — same shape/limits as
// rejectFarmerSchema above (a required, bounded-length reason string).
const removeProductSchema = z.object({
  reason: z.string().trim().min(1, 'A reason is required when removing a listing').max(300, 'Reason must be 300 characters or fewer')
});

// Admin Portal Batch 8 — Order Oversight (Disputes).

// PATCH /api/admin/disputes/:id/resolve — status is the admin's resolve
// decision only ('Open'/'UnderReview' are the dispute's own starting/
// in-progress states, not something set via this endpoint). refundAmount
// is optional and defaults to 0 in the service — a dispute can be
// resolved with no refund granted at all.
const resolveDisputeSchema = z.object({
  status: z.enum(['Resolved', 'Rejected'], { errorMap: () => ({ message: "Status must be 'Resolved' or 'Rejected'" }) }),
  resolution: z.string().trim().min(1, 'Resolution notes are required').max(500, 'Resolution must be 500 characters or fewer'),
  refundAmount: z.number().min(0, 'Refund amount cannot be negative').optional()
});

// Admin Portal Batch 9 (Part 2) — System Administration.

// PATCH /api/admin/settings — a flat key/value store (see SystemSetting.js's
// comment), so the body carries both the key being edited and its new
// value rather than the key coming from a route param.
const updateSettingSchema = z.object({
  key: z.string().trim().min(1, 'Setting key is required').max(100, 'Setting key must be 100 characters or fewer'),
  value: z.string().trim().min(1, 'Setting value is required').max(300, 'Setting value must be 300 characters or fewer')
});

// POST /api/admin/notifications/broadcast — audience mirrors Role.roleName's
// enum plus the literal 'all', matching adminService.broadcastNotification.
const broadcastNotificationSchema = z.object({
  audience: z.enum(['all', 'Customer', 'Farmer', 'DeliveryPartner', 'Admin'], {
    errorMap: () => ({ message: "Audience must be 'all', 'Customer', 'Farmer', 'DeliveryPartner', or 'Admin'" })
  }),
  title: z.string().trim().min(1, 'A title is required').max(120, 'Title must be 120 characters or fewer'),
  message: z.string().trim().min(1, 'A message is required').max(500, 'Message must be 500 characters or fewer')
});

module.exports = {
  rejectFarmerSchema, setUserStatusSchema, createAdminSchema,
  categorySchema, updateCategorySchema, removeProductSchema,
  resolveDisputeSchema,
  updateSettingSchema, broadcastNotificationSchema
};
