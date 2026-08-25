// Auth Redesign Batch F1 — Shared domain utilities & constants
//
// Fixed dropdown list of major Sri Lankan banks, per
// `02-universal-design-system.md` §"Bank list": bank-name fields use this
// dropdown rather than free text, to reduce payout errors system-wide (not
// just at onboarding). Used by Farmer's and Delivery Partner's bank-account
// section (B4) and anywhere else a bank name is collected.

export const banks = [
  'Commercial Bank',
  'Sampath Bank',
  'Hatton National Bank (HNB)',
  'Bank of Ceylon (BOC)',
  "People's Bank",
  'National Savings Bank (NSB)',
  'DFCC Bank',
  'Seylan Bank',
  'Other',
];
