// Auth Redesign Batch F1 — Shared domain utilities & constants
//
// NIC format check and +94 phone formatting/validation, per
// `02-universal-design-system.md`'s "Phone numbers" and "NIC format" rows:
// phone fields always show the +94 prefix with local grouping, and NIC
// fields must accept both the old and new formats.
//
// Backend note: `authValidator.js`'s `mobileNumber` check today is the
// generic `/^\+?[0-9]{7,15}$/` and `profileValidator.js`'s `nationalId` is
// just `min(1)` — neither enforces the Sri Lanka-specific shapes below.
// These utilities are the first real format check for either field; they
// run client-side only for now (immediate feedback in the F4 onboarding
// cards), not a change to the backend's more permissive schemas.

// Old format: 9 digits followed by V or X (upper or lower case).
// New format: 12 digits, no suffix.
const OLD_NIC_REGEX = /^[0-9]{9}[VXvx]$/;
const NEW_NIC_REGEX = /^[0-9]{12}$/;

export const isValidNIC = (value) => {
  const trimmed = (value || '').trim();
  return OLD_NIC_REGEX.test(trimmed) || NEW_NIC_REGEX.test(trimmed);
};

// Sri Lankan mobile numbers: a 9-digit subscriber number after the +94
// country code (the leading 0 of a locally-dialled number is dropped, e.g.
// 071 555 2210 -> 71 555 2210 -> +94 71 555 2210).
const LOCAL_DIGITS_REGEX = /^[0-9]{9}$/;

// Strip everything but digits, then drop a leading '94' (from a pasted
// +94.../94... number) or a leading '0' (from a locally-dialled number),
// leaving the bare 9-digit subscriber number.
const toLocalDigits = (value) => {
  let digits = (value || '').replace(/\D/g, '');
  if (digits.startsWith('94')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  return digits;
};

export const isValidMobileNumber = (value) => LOCAL_DIGITS_REGEX.test(toLocalDigits(value));

// Formats to the display convention used throughout the design system,
// e.g. '071 555 2210'. Formats progressively as the person types (safe to
// call on every keystroke), per the design system's "Fixed, non-editable
// +94 prefix chip ... formats as the person types" phone-input row.
export const formatMobileNumber = (value) => {
  const digits = toLocalDigits(value).slice(0, 9);
  const withLeadingZero = digits ? `0${digits}` : '';
  const parts = [
    withLeadingZero.slice(0, 3),
    withLeadingZero.slice(3, 6),
    withLeadingZero.slice(6, 10),
  ].filter(Boolean);
  return parts.join(' ');
};

// Converts a locally-formatted number to the '+94XXXXXXXXX' shape the
// backend's mobileNumber field expects.
export const toE164MobileNumber = (value) => {
  const digits = toLocalDigits(value);
  return digits ? `+94${digits}` : '';
};
