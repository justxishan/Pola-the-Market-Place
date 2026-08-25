import {
  Clock, MapPinned, Truck, Tag, IdCard, CalendarClock, ShieldCheck, CalendarDays,
  Phone, Map, Upload, Landmark, Building2, User, CreditCard,
} from 'lucide-react';
import { FileDropzone } from '../../../components/ui';
import { GateList, SKIP_TO_FINISH } from '../../../components/onboarding/OnboardingCardFlow';
import { banks } from '../../../utils/banks';
import { districts } from '../../../utils/locations';

// F8 — Delivery onboarding stack (03-authentication-screens.md, Section F).
// Feeds the same F4 engine as F6/F7 — genuinely new UI, no prior
// delivery-registration screen to retire, but the shell, fixed
// skip/continue footer, and per-step icon background all come free.
// Renders in the Navy & Cream theme automatically (CSS vars switched at
// ROLE-01) — no per-step theme code needed here.
//
// --- Bug-fix pass (see NOTES.md) ---
// - `vehicleIntro`/`bankIntro` now set `skipTo`, so Skip actually jumps
//   past that whole section instead of landing on its first field.
// - Three field names below were renamed to match what the backend's
//   `vehicleDetailsSchema` actually validates against — see
//   DeliveryOnboarding.jsx, where the old names meant "Save vehicle &
//   license" 400'd on three missing required fields every time:
//     vehicleRegistrationNumber -> vehicleNumber
//     licenseExpiryDate         -> licenseExpiry
//     yearsOfExperience         -> yearsOfDrivingExperience
// - `accountHolderName` -> `accountHolder`, same reason as Farmer's bank
//   step (bankAccountSchema key).
// - `accountNumber` now uses the `number` variant instead of
//   `numeric-stepper`.
// - `deliveryZones` now offers the real 25-district list from
//   `utils/locations.js` — this was explicitly left as a 5-item
//   placeholder ("swap ... before shipping") that never got swapped.
// - The bank list now comes from the shared `utils/banks.js` instead of a
//   shorter, differently-keyed local copy.

const VEHICLE_TYPES = [
  { value: 'bicycle', label: 'Bicycle' },
  { value: 'motorbike', label: 'Motorbike' },
  { value: 'three_wheeler', label: 'Three-wheeler' },
  { value: 'van', label: 'Van' },
  { value: 'truck', label: 'Truck' },
];

const BANK_OPTIONS = banks.map((b) => ({ value: b, label: b }));
const DISTRICT_OPTIONS = districts.map((d) => ({ value: d, label: d }));

export const deliveryOnboardingSteps = [
  // DEL-01..02 — Personalization (cosmetic, no backing schema in B4 — see
  // DeliveryOnboarding.jsx for the flagged gap)
  {
    id: 'workingHours',
    section: 'Personalize',
    icon: Clock,
    heading: 'When do you prefer to work?',
    bodyType: 'field',
    field: { name: 'workingHours', variant: 'text', label: 'Preferred working hours', placeholder: 'e.g. Mornings', required: false },
    skippable: true,
  },
  {
    id: 'preferredArea',
    section: 'Personalize',
    icon: MapPinned,
    heading: 'What area do you usually cover?',
    bodyType: 'field',
    field: { name: 'preferredArea', variant: 'text', label: 'Preferred general area', required: false },
    skippable: true,
  },

  // DEL-03 — Vehicle & license (intro / gate card)
  {
    id: 'vehicleIntro',
    section: 'Vehicle & license',
    icon: Truck,
    heading: 'Tell us about your vehicle',
    bodyType: 'custom',
    render: () => (
      <GateList
        items={['Vehicle type & registration number', 'Driving license & expiry date', 'Insurance, experience & emergency contact']}
      />
    ),
    continueLabel: 'Add details',
    skippable: true,
    skipTo: 'bankIntro', // was a no-op before this fix — Skip landed on 'vehicleType' instead
  },

  // DEL-04..11 — Vehicle & license, one field per card (vehicleDetailsSchema)
  {
    id: 'vehicleType',
    section: 'Vehicle & license',
    icon: Truck,
    heading: 'Vehicle type',
    bodyType: 'field',
    field: { name: 'vehicleType', variant: 'select', label: 'Vehicle type', options: VEHICLE_TYPES },
  },
  {
    // Field renamed vehicleRegistrationNumber -> vehicleNumber to match
    // vehicleDetailsSchema — see DeliveryOnboarding.jsx.
    id: 'vehicleNumber',
    section: 'Vehicle & license',
    icon: Tag,
    heading: 'Vehicle registration number',
    bodyType: 'field',
    field: { name: 'vehicleNumber', variant: 'text', label: 'Registration number' },
  },
  {
    id: 'licenseNumber',
    section: 'Vehicle & license',
    icon: IdCard,
    heading: 'Driving license number',
    bodyType: 'field',
    field: { name: 'licenseNumber', variant: 'text', label: 'License number' },
  },
  {
    // Field renamed licenseExpiryDate -> licenseExpiry to match
    // vehicleDetailsSchema.
    id: 'licenseExpiry',
    section: 'Vehicle & license',
    icon: CalendarClock,
    heading: 'License expiry date',
    bodyType: 'field',
    field: { name: 'licenseExpiry', variant: 'date', label: 'Expiry date' },
  },
  {
    id: 'insuranceDetails',
    section: 'Vehicle & license',
    icon: ShieldCheck,
    heading: 'Insurance details',
    bodyType: 'field',
    field: { name: 'insuranceDetails', variant: 'text', label: 'Insurance details' },
  },
  {
    // Field renamed yearsOfExperience -> yearsOfDrivingExperience to match
    // vehicleDetailsSchema.
    id: 'yearsOfDrivingExperience',
    section: 'Vehicle & license',
    icon: CalendarDays,
    heading: 'Years of driving experience',
    bodyType: 'field',
    field: { name: 'yearsOfDrivingExperience', variant: 'numeric-stepper', label: 'Years of experience', max: 60 },
  },
  {
    id: 'emergencyContact',
    section: 'Vehicle & license',
    icon: Phone,
    heading: 'Emergency contact',
    bodyType: 'field',
    field: { name: 'emergencyContact', variant: 'phone', label: 'Emergency contact number' },
  },
  {
    id: 'deliveryZones',
    section: 'Vehicle & license',
    icon: Map,
    heading: 'Delivery zones (optional)',
    subtext: 'Pick as many as apply — you can change this later.',
    bodyType: 'custom',
    // Multi-select, and explicitly optional — Next stays enabled with none
    // picked, so this doesn't reuse the single-choice `selection` body.
    render: (value, setValue) => {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (v) =>
        setValue(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
      return (
        <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
          {DISTRICT_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 rounded-[var(--radius-default)] bg-[var(--surface-3)] px-3 py-2 text-sm text-[var(--text-primary)] [box-shadow:var(--shadow-field)]"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt.value)}
                onChange={() => toggle(opt.value)}
              />
              {opt.label}
            </label>
          ))}
        </div>
      );
    },
    continueLabel: 'Save vehicle & license',
  },
  {
    id: 'licenseDocument',
    section: 'Vehicle & license',
    icon: Upload,
    heading: 'Upload license / ID document',
    subtext: 'JPG, PNG, or PDF, up to 10MB.',
    bodyType: 'custom',
    render: (value, setValue) => (
      <FileDropzone
        label="License / ID document"
        accept=".jpg,.jpeg,.png,.pdf"
        file={value ? { name: value.name } : null}
        onSelect={(file) => setValue(file)}
        onRemove={() => setValue(null)}
      />
    ),
    skippable: true,
    skipLabel: "I'll upload this later",
  },

  // DEL-13 — Bank account (intro folded into the first field card, same
  // reused shell/fields as FRM-16..20, different intro copy)
  {
    id: 'bankIntro',
    section: 'Payout details',
    icon: Landmark,
    heading: 'Get paid for your deliveries',
    bodyType: 'custom',
    render: () => <GateList items={['Bank & branch', 'Account holder name', 'Account number']} />,
    continueLabel: 'Add bank details',
    skippable: true,
    skipTo: SKIP_TO_FINISH, // was a no-op before this fix — Skip landed on 'bankName' instead
  },
  {
    id: 'bankName',
    section: 'Payout details',
    icon: Building2,
    heading: 'Bank name',
    bodyType: 'field',
    field: { name: 'bankName', variant: 'select', label: 'Bank', options: BANK_OPTIONS },
  },
  {
    id: 'branch',
    section: 'Payout details',
    icon: Landmark,
    heading: 'Branch',
    bodyType: 'field',
    field: { name: 'branch', variant: 'text', label: 'Branch' },
  },
  {
    // Field renamed accountHolderName -> accountHolder to match
    // bankAccountSchema — see DeliveryOnboarding.jsx.
    id: 'accountHolder',
    section: 'Payout details',
    icon: User,
    heading: 'Account holder name',
    bodyType: 'field',
    field: { name: 'accountHolder', variant: 'text', label: 'Account holder name' },
  },
  {
    id: 'accountNumber',
    section: 'Payout details',
    icon: CreditCard,
    heading: 'Account number',
    bodyType: 'field',
    // Was 'numeric-stepper' (a +/- click counter) — unusable for a 10+
    // digit account number.
    field: { name: 'accountNumber', variant: 'number', label: 'Account number' },
    continueLabel: 'Save bank details',
    skippable: true,
    skipLabel: "I'll add this later",
  },
];