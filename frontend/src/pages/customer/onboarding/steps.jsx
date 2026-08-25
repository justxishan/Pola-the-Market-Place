import {
  ShoppingBasket, Users, CalendarDays, MapPin, Map, Building2, Home, Mail, Phone,
  Wallet, Landmark, User, Hash,
} from 'lucide-react';
import { GateList, SKIP_TO_FINISH } from '../../../components/onboarding/OnboardingCardFlow';
import { provinces, districtsForProvince } from '../../../utils/locations';
import { banks } from '../../../utils/banks';
import { isValidMobileNumber } from '../../../utils/validators';

// F6 — Customer onboarding stack (03-authentication-screens.md, Section D).
// Feeds frontend/src/components/onboarding/OnboardingCardFlow.jsx (F4).
//
// Renamed .js -> .jsx in the bug-fix pass: the gate card below needs to
// render an actual <GateList /> element, which esbuild/Vite will only parse
// as JSX from a .jsx file.
//
// Every step sets its own `section` — the pill shown in the card header —
// instead of relying on the engine's old flow-wide "Onboarding" default.
// Every step also sets `icon`, which drives that card's decorative
// background blob, so the visual changes with what's actually being asked.
//
// --- Bug-fix pass (see NOTES.md) ---
// - `addressIntro` now actually skips the address section on Skip
//   (`skipTo`), instead of landing on 'province' — the reported bug.
// - `province`/`district` are wired to the real 9-province/25-district data
//   from utils/locations.js instead of an empty, option-less <select>.
// - Added `receiverPhone`: the backend's addressValidator requires a phone
//   number on every address, but nothing in this stack used to collect one,
//   so "Save address" 400'd every single time.
// - Added a 4-field "bank transfer reference" sub-sequence, shown only when
//   BANK_TRANSFER is chosen on `paymentPreference` — the backend rejects a
//   BANK_TRANSFER preference with no `reference` object, and previously the
//   UI never gave the person a way to supply one.
const provinceOptions = provinces.map((p) => ({ value: p, label: p }));
const bankOptions = banks.map((b) => ({ value: b, label: b }));

export const customerOnboardingSteps = [
  // CUS-01..03 — Personalization (light preference signal, never blocks)
  {
    id: 'buysFor',
    section: 'Personalize',
    icon: ShoppingBasket,
    heading: 'What do you usually buy?',
    subtext: 'Helps us recommend the right farmers first.',
    bodyType: 'selection',
    options: [
      { value: 'produce', label: 'Fresh produce' },
      { value: 'dairy', label: 'Dairy & eggs' },
      { value: 'grains', label: 'Grains & staples' },
    ],
    skippable: true,
    skipLabel: 'Skip for now',
  },
  {
    id: 'householdSize',
    section: 'Personalize',
    icon: Users,
    heading: 'How many people are you usually shopping for?',
    bodyType: 'field',
    field: { name: 'householdSize', variant: 'number', label: 'Household size', required: false },
    skippable: true,
    skipLabel: 'Skip for now',
  },
  {
    id: 'deliveryDays',
    section: 'Personalize',
    icon: CalendarDays,
    heading: 'Which days work best for delivery?',
    bodyType: 'field',
    field: { name: 'deliveryDays', variant: 'text', label: 'Preferred days', placeholder: 'e.g. Weekdays', required: false },
    skippable: true,
    skipLabel: 'Skip for now',
  },

  // CUS-04 — Add address (intro / gate card)
  {
    id: 'addressIntro',
    section: 'Delivery address',
    icon: MapPin,
    heading: 'Add a delivery address',
    subtext: 'Saving one now speeds up checkout later.',
    bodyType: 'custom',
    render: () => (
      <GateList
        items={['Province & district', 'City, street and postal code', "Who's receiving deliveries"]}
      />
    ),
    continueLabel: 'Add address',
    skippable: true,
    skipLabel: 'Skip for now',
    skipTo: 'paymentPreference', // was a no-op before this fix — Skip landed on 'province' instead
  },

  // CUS-05..11 — Address mini-sequence, one field per card
  {
    id: 'province',
    section: 'Delivery address',
    icon: Map,
    heading: 'Which province?',
    bodyType: 'field',
    field: {
      name: 'province',
      variant: 'select',
      label: 'Province',
      options: provinceOptions,
      clears: ['district'], // a new province invalidates whatever district was picked before
    },
  },
  {
    id: 'district',
    section: 'Delivery address',
    icon: Map,
    heading: 'Which district?',
    bodyType: 'field',
    field: {
      name: 'district',
      variant: 'select',
      label: 'District',
      // Cascades off the province just chosen instead of listing all 25
      // districts (or, as before the fix, none at all).
      options: (values) => districtsForProvince(values.province).map((d) => ({ value: d, label: d })),
    },
  },
  {
    id: 'city',
    section: 'Delivery address',
    icon: Building2,
    heading: 'City / town',
    bodyType: 'field',
    field: { name: 'city', variant: 'text', label: 'City / town' },
  },
  {
    id: 'street',
    section: 'Delivery address',
    icon: Home,
    heading: 'Street / house no.',
    bodyType: 'field',
    field: { name: 'street', variant: 'text', label: 'Street / house no.' },
  },
  {
    id: 'postalCode',
    section: 'Delivery address',
    icon: Mail,
    heading: 'Postal code',
    bodyType: 'field',
    field: { name: 'postalCode', variant: 'number', label: 'Postal code', placeholder: '5 digits' },
  },
  {
    id: 'receiver',
    section: 'Delivery address',
    icon: Phone,
    heading: "Who's receiving it?",
    bodyType: 'field',
    field: { name: 'receiverName', variant: 'text', label: 'Receiver name' },
  },
  {
    // New step — the backend requires a phone number on every address
    // (addressValidator.js), but no card in this stack ever asked for one,
    // so every "Save address" 400'd on a missing required field.
    id: 'receiverPhone',
    section: 'Delivery address',
    icon: Phone,
    heading: "Receiver's phone number",
    subtext: "So the delivery partner can reach whoever's at the door.",
    bodyType: 'field',
    field: { name: 'receiverPhone', variant: 'phone', label: 'Phone number' },
    continueLabel: 'Save address',
    validate: (value) => (isValidMobileNumber(value) ? null : 'Enter a 9-digit mobile number.'),
  },

  // CUS-12 — How you'll pay
  {
    id: 'paymentPreference',
    section: 'Payment',
    icon: Wallet,
    heading: "How you'll pay",
    subtext: 'No card required — Cash on Delivery works with zero setup.',
    bodyType: 'selection',
    options: [
      { value: 'COD', label: 'Cash on delivery' },
      { value: 'BANK_TRANSFER', label: 'Save a bank transfer reference' },
    ],
    continueLabel: 'Continue',
    skippable: true,
    skipLabel: "I'll add this later",
    // Nothing used to come after this step so Skip already acted like
    // "finish"; making it explicit keeps that true now that the reference
    // sub-steps sit after it.
    skipTo: SKIP_TO_FINISH,
  },

  // CUS-13..16 — Bank transfer reference, only shown when BANK_TRANSFER was
  // chosen above. Bug-fix pass: the backend's paymentPreferenceSchema
  // rejects BANK_TRANSFER without a `reference` object; before this fix
  // nothing collected one, so choosing this option 400'd immediately.
  {
    id: 'referenceBankName',
    section: 'Payment',
    icon: Landmark,
    heading: 'Which bank?',
    bodyType: 'field',
    field: { name: 'referenceBankName', variant: 'select', label: 'Bank', options: bankOptions },
    showIf: (values) => values.paymentPreference === 'BANK_TRANSFER',
  },
  {
    id: 'referenceBranch',
    section: 'Payment',
    icon: Building2,
    heading: 'Branch',
    bodyType: 'field',
    field: { name: 'referenceBranch', variant: 'text', label: 'Branch' },
    showIf: (values) => values.paymentPreference === 'BANK_TRANSFER',
  },
  {
    id: 'referenceAccountHolder',
    section: 'Payment',
    icon: User,
    heading: 'Account holder name',
    bodyType: 'field',
    field: { name: 'referenceAccountHolder', variant: 'text', label: 'Account holder name' },
    showIf: (values) => values.paymentPreference === 'BANK_TRANSFER',
  },
  {
    id: 'referenceAccountNumber',
    section: 'Payment',
    icon: Hash,
    heading: 'Account number',
    bodyType: 'field',
    field: { name: 'referenceAccountNumber', variant: 'number', label: 'Account number' },
    continueLabel: 'Save',
    showIf: (values) => values.paymentPreference === 'BANK_TRANSFER',
  },
];
