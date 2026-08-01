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

const registerSchema = z.object({
  roleName: z.enum(['Admin', 'Customer', 'Farmer', 'DeliveryPartner']),
  username: z.string().min(3, 'Username must be at least 3 characters').trim().toLowerCase(),
  firstName: z.string().min(2, 'First name is required').trim(),
  lastName: z.string().min(2, 'Last name is required').trim(),
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  mobileNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid mobile number format'),
  alternatePhone: z.string().optional(),
  password: z.string().regex(passwordRegex, 'Password must contain at least 8 characters, one uppercase, one lowercase, one number, and one special character'),
  confirmPassword: z.string(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other', 'Prefer_not_to_say']).optional(),
  preferredLanguage: z.string().default('English'),
  address: addressSchema,
  termsAccepted: z.literal(true, { errorMap: () => ({ message: "Terms and conditions must be accepted" }) }),
  
  // Farmer Specific Fields (Optional at base level, validated in controller based on role)
  farmData: z.object({
    farmName: z.string().min(1), farmRegistrationNumber: z.string().optional(),
    farmAddress: z.string().min(1), farmSize: z.string().min(1),
    farmingType: z.string().min(1), yearsOfExperience: z.number().min(0),
    nationalId: z.string().min(1), emergencyContact: z.string().min(1),
    bankAccount: z.object({ bankName: z.string(), branch: z.string(), accountHolder: z.string(), accountNumber: z.string() })
  }).optional(),

  // Delivery Specific Fields
  deliveryData: z.object({
    vehicleType: z.string().min(1), vehicleNumber: z.string().min(1),
    licenseNumber: z.string().min(1), licenseExpiry: z.string(),
    insuranceDetails: z.string().min(1), yearsOfDrivingExperience: z.number().min(0),
    emergencyContact: z.string().min(1),
    bankAccount: z.object({ bankName: z.string(), branch: z.string(), accountHolder: z.string(), accountNumber: z.string() })
  }).optional()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

module.exports = { registerSchema, loginSchema };