import { User, Phone } from 'lucide-react';

// Auth Redesign Batch F4 — ID-01..03 (03-authentication-screens.md
// Section B) expressed as the config OnboardingCardFlow.jsx consumes.
// `mobileNumber`'s validate runs against the raw digits the person typed
// (the engine never sees the "+94" chip — Input's `phone` variant renders
// that separately) — IdentityFlow.jsx is what prepends "+94" before this
// reaches PATCH /api/auth/me, matching User.mobileNumber's stored format
// and authValidator.js's `^\+?[0-9]{7,15}$` regex.
const NAME_MIN_LENGTH = 2;
const PHONE_DIGITS = /^[0-9]{7,15}$/;

export const identitySteps = [
  {
    id: 'firstName',
    heading: "What's your first name?",
    bodyType: 'field',
    field: { name: 'firstName', variant: 'text', label: 'First name', icon: <User className="h-5 w-5" /> },
    continueLabel: 'Next',
    validate: (value) => (value.trim().length < NAME_MIN_LENGTH ? 'Enter your first name' : null),
  },
  {
    id: 'lastName',
    heading: "What's your last name?",
    bodyType: 'field',
    field: { name: 'lastName', variant: 'text', label: 'Last name', icon: <User className="h-5 w-5" /> },
    continueLabel: 'Next',
    validate: (value) => (value.trim().length < NAME_MIN_LENGTH ? 'Enter your last name' : null),
  },
  {
    id: 'mobileNumber',
    heading: "What's your phone number?",
    subtext: "We'll use this for order and delivery updates.",
    bodyType: 'field',
    field: { name: 'mobileNumber', variant: 'phone', label: 'Mobile number', icon: <Phone className="h-5 w-5" /> },
    continueLabel: 'Next',
    validate: (value) => (PHONE_DIGITS.test(value.trim()) ? null : 'Enter a valid mobile number'),
  },
  {
    id: 'termsAccepted',
    heading: 'Almost done',
    bodyType: 'checkbox',
    checkbox: {
      name: 'termsAccepted',
      label: (
        <span>
          I agree to the{' '}
          <a href="/legal/terms" target="_blank" rel="noreferrer" className="text-[var(--main)] underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/legal/privacy" target="_blank" rel="noreferrer" className="text-[var(--main)] underline">
            Privacy Policy
          </a>
        </span>
      ),
    },
    continueLabel: 'Agree & continue',
    validate: (value) => (value ? null : 'You need to agree to continue'),
  },
];
