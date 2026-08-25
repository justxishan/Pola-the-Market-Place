// Auth Redesign Batch F1 — Shared domain utilities & constants
//
// Single canonical source for Sri Lanka's provinces/districts. Previously
// these lived as two independent flat arrays inside
// `data/customerAccountMockData.js` (see that file's history) with no
// relationship between them. Every onboarding path that needs a
// province/district picker (Customer address, Farmer farm address, Delivery
// coverage area) imports from here instead of re-deriving the list.
//
// `districtsByProvince` is the source of truth; `provinces` and `districts`
// are derived from it so the three can never drift out of sync with each
// other.

export const districtsByProvince = {
  'Western Province': ['Colombo', 'Gampaha', 'Kalutara'],
  'Central Province': ['Kandy', 'Matale', 'Nuwara Eliya'],
  'Southern Province': ['Galle', 'Matara', 'Hambantota'],
  'Northern Province': ['Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu'],
  'Eastern Province': ['Batticaloa', 'Ampara', 'Trincomalee'],
  'North Western Province': ['Kurunegala', 'Puttalam'],
  'North Central Province': ['Anuradhapura', 'Polonnaruwa'],
  'Uva Province': ['Badulla', 'Monaragala'],
  'Sabaragamuwa Province': ['Ratnapura', 'Kegalle'],
};

export const provinces = Object.keys(districtsByProvince);

// Flat de-duplicated list, order preserved — same 25 districts and same
// ordering the old flat array in customerAccountMockData.js had, so any
// screen still rendering an unfiltered district dropdown sees no change.
export const districts = provinces.flatMap((province) => districtsByProvince[province]);

// Given a district, return its province — the inverse lookup a cascading
// "pick district first" UI (or a validation step) needs.
export const provinceForDistrict = (district) => {
  const match = provinces.find((province) => districtsByProvince[province].includes(district));
  return match || null;
};

// Given a province, return its districts (empty array for an unknown/unset
// province) — what a cascading "province, then district" select feeds its
// second dropdown from.
export const districtsForProvince = (province) => districtsByProvince[province] || [];
