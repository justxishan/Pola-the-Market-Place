const { z } = require('zod');

// Enterprise Password Policy: Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

const addressSchema = z.object({
  country: z.string().min(1, 'Country is required').trim(),
  state: z.string().min(1, 'State/Province is required').trim(),
  city: z.string().min(1, 'City is required').trim(),
  postalCode: z.string().min(1, 'Postal code is required').trim(),
  streetAddress: z.string().min(1, 'Street address is required').trim()
});

const bankAccountSchema = z.object({
  bankName: z.string().min(1),
  branch: z.string().min(1),
  accountHolder: z.string().min(1),
  accountNumber: z.string().min(1)
});

// NOTE: registration is intentionally "light" now. Only identity + login fields
// are required. Everything role-specific (farm details, vehicle details, banking)
// is optional here and gets filled in later via PUT /api/farmers/me or
// PUT /api/delivery/me, gated behind the requireCompleteProfile middleware.
const registerSchema = z.object({
  // BUG FIX: 'Admin' removed from the publicly-registrable roles. This
  // schema backs the PUBLIC POST /api/auth/register endpoint, and
  // authService.registerUser ran Admin.create(...) for any roleName it was
  // given with no further gate — meaning anyone could self-register as an
  // Admin. There is now no way to create an Admin through this endpoint;
  // use `node seedAdmin.js` (one-off, reads credentials from env vars) to
  // create the first admin account. A protected, Admin-only
  // POST /api/admin/users endpoint for creating additional admins is a
  // Phase 4 (Admin portal) task — see pola-backend-roadmap.md §2.1.
  roleName: z.enum(['Customer', 'Farmer', 'DeliveryPartner']),
  username: z.string().min(3, 'Username must be at least 3 characters').trim().toLowerCase().optional(),
  firstName: z.string().min(2, 'First name is required').trim(),
  lastName: z.string().min(2, 'Last name is required').trim(),
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  mobileNumber: z.string().regex(/^\+?[0-9]{7,15}$/, 'Invalid mobile number format'),
  alternatePhone: z.string().optional(),
  password: z.string().regex(passwordRegex, 'Password must contain at least 8 characters, one uppercase, one lowercase, one number, and one special character'),
  confirmPassword: z.string(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other', 'Prefer_not_to_say']).optional(),
  preferredLanguage: z.string().default('English'),
  address: addressSchema.partial().optional(),
  termsAccepted: z.literal(true, { errorMap: () => ({ message: "Terms and conditions must be accepted" }) }),

  // Farmer Specific Fields — all optional at registration, completed later
  farmData: z.object({
    farmName: z.string().min(1), farmRegistrationNumber: z.string().optional(),
    farmAddress: z.string().min(1), farmSize: z.string().min(1),
    farmingType: z.string().min(1), yearsOfExperience: z.number().min(0),
    nationalId: z.string().min(1), emergencyContact: z.string().min(1),
    bankAccount: bankAccountSchema
  }).partial().optional(),

  // Delivery Specific Fields — all optional at registration, completed later
  deliveryData: z.object({
    vehicleType: z.string().min(1), vehicleNumber: z.string().min(1),
    licenseNumber: z.string().min(1), licenseExpiry: z.string(),
    insuranceDetails: z.string().min(1), yearsOfDrivingExperience: z.number().min(0),
    emergencyContact: z.string().min(1),
    bankAccount: bankAccountSchema
  }).partial().optional()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

// Phase 1 / Step 3 (Forgot/Reset Password). .strict() here (unlike the
// schemas above, kept as-is) since these are brand-new endpoints with no
// existing looser convention to match.
const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address format').trim().toLowerCase()
}).strict();

const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
  newPassword: z.string().regex(passwordRegex, 'Password must contain at least 8 characters, one uppercase, one lowercase, one number, and one special character')
}).strict();

module.exports = { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema };
