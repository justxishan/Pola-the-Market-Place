const { z } = require('zod');

const bankAccountSchema = z.object({
  bankName: z.string().min(1, 'Bank name is required'),
  branch: z.string().min(1, 'Branch is required'),
  accountHolder: z.string().min(1, 'Account holder name is required'),
  accountNumber: z.string().min(1, 'Account number is required')
});

// PUT /api/farmers/me — completes the Farmer sub-profile after a "light" registration
// Kept as-is (untouched by Batch B4) so the old atomic PUT/CompleteFarmerProfile.jsx
// path keeps working right up until F9's cutover, per the roadmap's "nothing gets
// deleted before its replacement is live" ground rule. The new section endpoints
// below are additive, not a replacement of this schema.
const farmerProfileSchema = z.object({
  farmName: z.string().min(1, 'Farm name is required'),
  farmRegistrationNumber: z.string().optional(),
  farmAddress: z.string().min(1, 'Farm address is required'),
  farmSize: z.string().min(1, 'Farm size is required'),
  farmingType: z.string().min(1, 'Farming type is required'),
  yearsOfExperience: z.number().min(0, 'Years of experience is required'),
  nationalId: z.string().min(1, 'National ID is required'),
  emergencyContact: z.string().min(1, 'Emergency contact is required'),
  bankAccount: bankAccountSchema
});

// PUT /api/delivery/me — completes the DeliveryPartner sub-profile after a "light" registration
//
// Batch 3 fix: deliveryZones and preferredWorkingHours are real fields on
// the DeliveryPartner model but were missing here. Since validateRequest
// reassigns req.body to this schema's OWN parsed output (see its comment),
// any field not listed here — even a real model field — was silently
// stripped before ever reaching deliveryService.completeProfile. Both are
// optional: a partner completing their profile for the first time may not
// have decided on zones/hours yet, and VehicleDetailsForm.jsx's own comma-
// separated `deliveryZones` field already produces `[]` for an empty input,
// which should be an accepted (if not very useful) value, not a rejection.
const deliveryProfileSchema = z.object({
  vehicleType: z.string().min(1, 'Vehicle type is required'),
  vehicleNumber: z.string().min(1, 'Vehicle registration number is required'),
  licenseNumber: z.string().min(1, 'Driving license number is required'),
  licenseExpiry: z.string().min(1, 'License expiry is required'),
  insuranceDetails: z.string().min(1, 'Insurance details are required'),
  yearsOfDrivingExperience: z.number().min(0, 'Years of driving experience is required'),
  emergencyContact: z.string().min(1, 'Emergency contact is required'),
  deliveryZones: z.array(z.string()).optional(),
  preferredWorkingHours: z.string().optional(),
  bankAccount: bankAccountSchema
});

// ---------------------------------------------------------------------------
// Auth Redesign Batch B4 — section-based profile completion
// ---------------------------------------------------------------------------
// Same fields as farmerProfileSchema/deliveryProfileSchema above, just split
// into independently-submittable groups so each section can be saved (and
// skipped) on its own instead of one all-or-nothing PUT. bankAccountSchema
// is reused as-is for the bank section on every role — it was already
// standalone, this just stops bundling it into the bigger schemas by default.

// PATCH /api/farmers/me/farm-details (FARM-* cards)
const farmDetailsSchema = z.object({
  farmName: z.string().min(1, 'Farm name is required'),
  farmAddress: z.string().min(1, 'Farm address is required'),
  farmSize: z.string().min(1, 'Farm size is required'),
  farmingType: z.string().min(1, 'Farming type is required'),
  cropCategories: z.array(z.string()).optional(),
  yearsOfExperience: z.number().min(0, 'Years of experience is required'),
  farmRegistrationNumber: z.string().optional()
});

// PATCH /api/farmers/me/verification (FARM-VER-* cards). Document upload
// itself still goes through the existing POST /api/farmers/me/documents —
// this only covers the two plain-text verification fields.
const farmVerificationSchema = z.object({
  nationalId: z.string().min(1, 'National ID is required'),
  emergencyContact: z.string().min(1, 'Emergency contact is required')
});

// PATCH /api/delivery/me/vehicle-details (DEL-VEH-* cards) — vehicle and
// license fields travel together since F8's "vehicle/license sequence" is
// one onboarding section, not two.
const vehicleDetailsSchema = z.object({
  vehicleType: z.string().min(1, 'Vehicle type is required'),
  vehicleNumber: z.string().min(1, 'Vehicle registration number is required'),
  licenseNumber: z.string().min(1, 'Driving license number is required'),
  licenseExpiry: z.string().min(1, 'License expiry is required'),
  insuranceDetails: z.string().min(1, 'Insurance details are required'),
  yearsOfDrivingExperience: z.number().min(0, 'Years of driving experience is required'),
  emergencyContact: z.string().min(1, 'Emergency contact is required'),
  deliveryZones: z.array(z.string()).optional(),
  preferredWorkingHours: z.string().optional()
});

// PATCH /api/customer/me/payment-preference (CUS-11) — a preference field,
// not a card-capture form, per the free-tier-only constraint (§19). `reference`
// is only meaningful (and only validated) for BANK_TRANSFER.
const paymentPreferenceSchema = z.object({
  method: z.enum(['COD', 'BANK_TRANSFER'], {
    message: "method must be 'COD' or 'BANK_TRANSFER'"
  }),
  reference: bankAccountSchema.optional()
}).refine(
  (data) => data.method !== 'BANK_TRANSFER' || !!data.reference,
  { message: 'reference is required when method is BANK_TRANSFER', path: ['reference'] }
);

// Batch 4 / item 3. The document itself is added via multipart upload
// (POST /api/farmers/me/documents) — this only backs the DELETE variant,
// identifying which previously-uploaded document to remove by its stored URL.
const deleteDocumentSchema = z.object({
  documentUrl: z.string().min(1, 'documentUrl is required')
}).strict();

// Delivery Portal Batch 3. PATCH /api/delivery/me/availability — deliberately
// only ever accepts 'Available'/'Offline'. 'On_Delivery' is never a valid
// input here: it's system-set by acceptAssignment/confirmDelivery, and a
// partner manually claiming it would let them sit "busy" (invisible to
// getAvailablePool's Available-only browse check) without actually holding
// a delivery — same reasoning the plan calls out for this endpoint.
const availabilityUpdateSchema = z.object({
  availabilityStatus: z.enum(['Available', 'Offline'], {
    message: "availabilityStatus must be 'Available' or 'Offline'"
  })
}).strict();

// PATCH /api/customer/me (CUS-01..03 — personalization cards). Every field
// optional and each onboarding card autosaves one at a time via
// OnboardingCardFlow, same partial-PATCH shape as authService.completeIdentity.
// householdSize is coerced since a number-type <input>'s value still arrives
// as a string.
const customerPreferencesSchema = z.object({
  buysFor: z.enum(['produce', 'dairy', 'grains']).optional(),
  householdSize: z.coerce.number().int().min(1, 'Household size must be at least 1').optional(),
  deliveryDays: z.string().optional()
}).strict();

module.exports = {
  bankAccountSchema,
  farmerProfileSchema,
  deliveryProfileSchema,
  deleteDocumentSchema,
  availabilityUpdateSchema,
  // Batch B4
  farmDetailsSchema,
  farmVerificationSchema,
  vehicleDetailsSchema,
  paymentPreferenceSchema,
  customerPreferencesSchema
};
