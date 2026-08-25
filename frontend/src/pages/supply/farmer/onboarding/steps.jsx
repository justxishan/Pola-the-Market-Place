import {
  Sprout, Package, Store, Tractor, Tag, MapPin, Ruler, Leaf, Wheat, CalendarClock,
  FileText, ShieldCheck, IdCard, Phone, Upload, Landmark, Building2, User, CreditCard,
} from 'lucide-react';
import { FileDropzone } from '../../../../components/ui';
import { GateList, SKIP_TO_FINISH } from '../../../../components/onboarding/OnboardingCardFlow';
import { banks } from '../../../../utils/banks';
import { isValidNIC } from '../../../../utils/validators';

// F7 — Farmer onboarding stack (03-authentication-screens.md, Section E).
// Feeds frontend/src/components/onboarding/OnboardingCardFlow.jsx (F4) —
// same shared engine as F6, so the fixed skip/continue footer and the
// per-step background icon come along unmodified. Renders in the Olive &
// Beige theme automatically (CSS vars switched at ROLE-01), no per-step
// theme code needed here.
//
// --- Bug-fix pass (see NOTES.md) ---
// - `farmIntro`/`verificationIntro`/`bankIntro` now set `skipTo`, so Skip
//   actually jumps past that whole section instead of landing on its first
//   field (same underlying engine bug as Customer's `addressIntro`).
// - `accountHolderName` -> `accountHolder`: FarmerOnboarding.jsx's save
//   sends this under the key the backend's bankAccountSchema actually
//   expects (`accountHolder`) — the mismatch meant "Save bank details"
//   always 400'd on a missing required field.
// - `accountNumber` now uses the `number` input variant instead of
//   `numeric-stepper` (a +/- counter is not how anyone enters a 10+ digit
//   account number one click at a time).
// - The bank list now comes from the shared `utils/banks.js` (built for
//   exactly this) instead of a shorter, differently-keyed local copy.
// - `nationalId` validation now uses the shared `isValidNIC` check instead
//   of re-implementing the same regex locally.

const CROP_CATEGORIES = [
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'grains', label: 'Rice & Grains' },
  { value: 'fruits', label: 'Fruits' },
  { value: 'spices', label: 'Spices' },
  { value: 'other', label: 'Other' },
];

const BANK_OPTIONS = banks.map((b) => ({ value: b, label: b }));

export const farmerOnboardingSteps = [
  // FRM-01..03 — Personalization (cosmetic, no backing schema in B4 — see
  // FarmerOnboarding.jsx for the flagged gap)
  {
    id: 'farmingInterests',
    section: 'Personalize',
    icon: Sprout,
    heading: 'What are you interested in growing or selling?',
    bodyType: 'field',
    field: { name: 'farmingInterests', variant: 'text', label: 'Farming interests', required: false },
    skippable: true,
  },
  {
    id: 'harvestVolume',
    section: 'Personalize',
    icon: Package,
    heading: "What's your typical harvest volume?",
    bodyType: 'field',
    field: { name: 'harvestVolume', variant: 'text', label: 'Typical harvest volume', placeholder: 'e.g. 200kg / month', required: false },
    skippable: true,
  },
  {
    id: 'sellingExperience',
    section: 'Personalize',
    icon: Store,
    heading: 'Have you sold online before?',
    bodyType: 'selection',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No, first time' },
    ],
    skippable: true,
  },

  // FRM-04 — Add farm (intro / gate card)
  {
    id: 'farmIntro',
    section: 'Farm details',
    icon: Tractor,
    heading: 'Tell us about your farm',
    bodyType: 'custom',
    render: () => (
      <GateList items={['Farm name, address & size', 'What you grow, years farming', 'Optional registration number']} />
    ),
    continueLabel: 'Add farm details',
    skippable: true,
    skipTo: 'verificationIntro', // was a no-op before this fix — Skip landed on 'farmName' instead
  },

  // FRM-05..11 — Farm details, one field per card (farmDetailsSchema)
  {
    id: 'farmName',
    section: 'Farm details',
    icon: Tag,
    heading: 'Farm name',
    bodyType: 'field',
    field: { name: 'farmName', variant: 'text', label: 'Farm name' },
  },
  {
    id: 'farmAddress',
    section: 'Farm details',
    icon: MapPin,
    heading: 'Farm address',
    bodyType: 'field',
    field: { name: 'farmAddress', variant: 'text', label: 'Farm address' },
  },
  {
    id: 'farmSize',
    section: 'Farm details',
    icon: Ruler,
    heading: 'Farm size',
    bodyType: 'field',
    field: { name: 'farmSize', variant: 'text', label: 'Farm size', placeholder: 'e.g. 5 Acres' },
  },
  {
    id: 'farmingType',
    section: 'Farm details',
    icon: Leaf,
    heading: 'Farming type',
    bodyType: 'field',
    field: {
      name: 'farmingType',
      variant: 'select',
      label: 'Farming type',
      options: [
        { value: 'organic', label: 'Organic' },
        { value: 'conventional', label: 'Conventional' },
        { value: 'mixed', label: 'Mixed' },
      ],
    },
  },
  {
    id: 'cropCategories',
    section: 'Farm details',
    icon: Wheat,
    heading: 'What do you grow?',
    subtext: 'Pick all that apply.',
    bodyType: 'custom',
    // Multi-select checkboxes — the engine's built-in 'selection' body is
    // single-choice only (SelectionTile writes one value), so cropCategories
    // renders its own checkbox list here and writes an array to `setValue`.
    render: (value, setValue) => {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (v) =>
        setValue(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
      return (
        <div className="space-y-2">
          {CROP_CATEGORIES.map((opt) => (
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
  },
  {
    id: 'yearsOfExperience',
    section: 'Farm details',
    icon: CalendarClock,
    heading: 'Years of experience',
    bodyType: 'field',
    field: { name: 'yearsOfExperience', variant: 'numeric-stepper', label: 'Years of experience', max: 80 },
  },
  {
    id: 'farmRegistrationNumber',
    section: 'Farm details',
    icon: FileText,
    heading: 'Farm registration number (optional)',
    bodyType: 'field',
    field: { name: 'farmRegistrationNumber', variant: 'text', label: 'Registration number', required: false },
    continueLabel: 'Save farm details',
  },

  // FRM-12 — Verification (intro / gate card)
  {
    id: 'verificationIntro',
    section: 'Verification',
    icon: ShieldCheck,
    heading: 'Verify your farm',
    subtext: 'Builds buyer trust and unlocks payouts.',
    bodyType: 'custom',
    render: () => (
      <GateList items={['National ID (NIC)', 'Emergency contact', 'Optional verification document']} />
    ),
    continueLabel: 'Start verification',
    skippable: true,
    skipTo: 'bankIntro', // was a no-op before this fix — Skip landed on 'nationalId' instead
  },

  // FRM-13..15 — Verification (farmVerificationSchema + document upload)
  {
    id: 'nationalId',
    section: 'Verification',
    icon: IdCard,
    heading: 'National ID (NIC)',
    subtext: 'Old format (9 digits + V/X) or new 12-digit format.',
    bodyType: 'field',
    field: { name: 'nationalId', variant: 'text', label: 'NIC number' },
    validate: (value) => (isValidNIC(value) ? null : 'Enter a valid NIC number (old 9-digit + V/X, or new 12-digit).'),
  },
  {
    id: 'emergencyContact',
    section: 'Verification',
    icon: Phone,
    heading: 'Emergency contact',
    bodyType: 'field',
    field: { name: 'emergencyContact', variant: 'phone', label: 'Emergency contact number' },
  },
  {
    id: 'verificationDocument',
    section: 'Verification',
    icon: Upload,
    heading: 'Upload a document',
    subtext: 'JPG, PNG, or PDF, up to 10MB.',
    bodyType: 'custom',
    // FileDropzone owns its own upload call in FarmerOnboarding.jsx —
    // this step just tracks the picked File object in flow state.
    render: (value, setValue) => (
      <FarmDocumentField value={value} setValue={setValue} />
    ),
    continueLabel: 'Continue',
    skippable: true,
    skipLabel: "I'll upload this later",
  },

  // FRM-16 — Bank account (intro / gate card)
  {
    id: 'bankIntro',
    section: 'Payout details',
    icon: Landmark,
    heading: 'Get paid for your harvest',
    bodyType: 'custom',
    render: () => <GateList items={['Bank & branch', 'Account holder name', 'Account number']} />,
    continueLabel: 'Add bank details',
    skippable: true,
    skipLabel: "I'll add this later",
    skipTo: SKIP_TO_FINISH, // was a no-op before this fix — Skip landed on 'bankName' instead
  },

  // FRM-17..20 — Bank account (bankAccountSchema)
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
    // Field renamed accountHolderName -> accountHolder to match the key
    // bankAccountSchema actually validates against — see FarmerOnboarding.jsx.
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
  },
];

// Small local component so the FileDropzone JSX doesn't have to live inline
// inside the config array above.
function FarmDocumentField({ value, setValue }) {
  return (
    <FileDropzone
      label="Verification document"
      accept=".jpg,.jpeg,.png,.pdf"
      file={value ? { name: value.name } : null}
      onSelect={(file) => setValue(file)}
      onRemove={() => setValue(null)}
    />
  );
}