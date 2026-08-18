const { z } = require('zod');

const bankAccountSchema = z.object({
  bankName: z.string().min(1, 'Bank name is required'),
  branch: z.string().min(1, 'Branch is required'),
  accountHolder: z.string().min(1, 'Account holder name is required'),
  accountNumber: z.string().min(1, 'Account number is required')
});

// PUT /api/farmers/me — completes the Farmer sub-profile after a "light" registration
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

module.exports = { farmerProfileSchema, deliveryProfileSchema, deleteDocumentSchema, availabilityUpdateSchema };