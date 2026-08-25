# Project Notes

## Two comment-labeling schemes, both intentional

Comments throughout this codebase reference two different planning
documents from two different points in the project's history. Neither is
a mistake, and neither should be rewritten to match the other — they
genuinely record *when* and *why* something was built.

- **`// Phase 1 / Step N (Feature)`** — the original, pre-batching,
  per-endpoint roadmap. Example: `// Phase 1 / Step 6 (Reviews).` in
  `backend/services/reviewService.js`.
- **`// Batch N — Feature`** — the current, batched build plan, used for
  everything built from the Farmer Backend Batched Plan onward. Example:
  `// Batch 5 — Verification status endpoint` in
  `backend/controllers/farmerController.js`.
- The frontend has its own `// Batch N (Frontend Wiring Plan)` comments,
  referencing yet another (frontend-specific) batched plan — same idea,
  different document. Example: `frontend/src/api/reviews.js`.

If you're reading old code and see `Phase 1 / Step N`, that's earlier work
than anything labeled `Batch N`. Don't read the two schemes as
contradictory — they're sequential, not competing.

## Codebase cleanup pass

A phased cleanup (`POLA-Codebase-Cleanup-Phased-Plan.md`) was run across
this codebase to remove duplicated logic and dead code without changing
behavior. In brief:

- **Phase 1–2 (backend):** introduced `backend/utils/httpErrors.js` and
  `backend/utils/ownership.js` so the repeated "look up the Farmer/Customer
  that owns this request, 404 if missing" pattern has one implementation
  instead of ~25 copies.
- **Phase 5 (backend tests):** introduced `backend/tests/setup/factories.js`
  so the 9 service test files share one `makeFarmer`/`makeCustomer`/
  `makeFarmerWithProduct`/`uniqueEmail` instead of each redefining its own.
- **Phase 6 (frontend):** moved the three notification API functions out of
  `frontend/src/api/customer.js` into their own `frontend/src/api/notifications.js`,
  since notifications are shared across every portal, not customer-specific.
- **Phase 7 (frontend):** deleted three orphaned mock-data files
  (`notificationsMockData.js`, `reviewsMockData.js`, `wishlistMockData.js`)
  that had zero real importers left.

See the phased-plan document itself for the full reasoning behind each
step, and `backend/.env.example` for the environment variables the backend
actually reads.


## Auth Redesign Batched Plan

Tracks the `pola-auth-redesign-roadmap.md` (`01`–`04`) batched build —
replacing the three password-gated front doors with one passwordless,
role-deferred flow. Code comments reference this as
`// Auth Redesign Batch <ID> — <feature>`, its own third labeling scheme
alongside the two above.

- **B1 (backend, schema only):** `User.roleId` and `User.password` became
  optional — a "no role yet" account is represented as `roleId: null`, not
  a sentinel `Unassigned` Role row (see the comment on `User.roleId`).
  Added `LOGIN` to `OTP.type`. Flipped `DeliveryPartner.profileComplete`'s
  default to `false` (no existing DeliveryPartner data depended on `true`,
  unlike Farmer's). `authUtils.generateToken` now defaults/documents
  `roleName` as nullable. Added `GOOGLE_CLIENT_ID` to `.env.example`. No
  routes, controllers, or frontend touched — deliberately out of scope
  until B2.
- **B2 (backend):** passwordless front door. `authService.requestLoginOtp`/
  `verifyLoginOtp` reuse the existing OTP send/verify machinery with the new
  `LOGIN` type; `authenticateWithGoogle` verifies a Google ID token via
  `google-auth-library`'s `OAuth2Client`. Both find-or-create a single bare
  `User` per email (`roleId: null`, placeholder name/phone, `termsAccepted:
  false`) so the same email arriving via OTP first and Google second (or
  vice versa) always resolves to one account. New routes `POST
  /api/auth/request-otp`, `/verify-otp`, `/google`, all behind the existing
  `authLimiter`. Placeholder identity fields are never surfaced — every
  response reports `firstName`/`lastName`/`role` as `null` for an account
  that hasn't completed identity yet (see `buildSessionState` in
  `authService.js`). No name/phone/role capture and no SMS fallback — both
  explicitly out of scope for this batch.
- **B3 (backend):** identity completion & role selection. `authService.
  completeIdentity` writes `firstName`/`lastName`/`mobileNumber`/
  `termsAccepted` for an authenticated bare (or existing) account — reusing
  `termsAccepted` itself as the "has this account finished identity
  completion?" flag, since B1 didn't add a dedicated field for it.
  `selectRole` assigns a role and creates the matching sub-profile exactly
  once (a repeat call for an already-assigned account is a no-op); `Admin`
  is rejected both by the new `selectRoleSchema` validator and by
  `selectRole`'s own `SELECTABLE_ROLES` check. `getSessionState` backs `GET
  /api/auth/me`, returning `hasIdentity`/`hasRole`/`role`/`profileComplete`
  so F2's routing knows which screen to resume on. New routes `PATCH
  /api/auth/me`, `POST /api/auth/select-role`, `GET /api/auth/me`, all
  behind `protect` only (no `authorize` — an account with no role yet must
  still be able to reach these).
- **B4 (backend):** section-based profile completion. Replaces the single
  atomic `PUT /api/farmers/me` / `PUT /api/delivery/me` (both kept, unchanged,
  until F9's cutover) with independently-saveable, independently-skippable
  sections: `farmerService.updateFarmDetails`/`updateVerification`/
  `updateBankAccount` and `deliveryService.updateVehicleDetails`/
  `updateBankAccount`, each backed by its own new `farmDetailsComplete`/
  `verificationSubmitted`/`bankAccountComplete` (Farmer) or
  `vehicleDetailsComplete`/`bankAccountComplete` (DeliveryPartner) flag.
  `profileComplete` stays the one field `requireCompleteProfile` reads — it's
  now derived from those flags (`||`, never reset back to false), so an
  already-complete legacy profile from the old atomic PUT can't be
  un-completed just by touching one new section later, and `createProduct`/
  `acceptAssignment` stay gated on exactly the same overall-complete
  condition as before. New routes: `PATCH /api/farmers/me/farm-details`,
  `/verification`, `/bank-account`; `PATCH /api/delivery/me/vehicle-details`,
  `/bank-account`. `bankAccountSchema` (already standalone in
  `profileValidator.js`) is reused as-is for both roles' bank section.
  **Customer:** new `customerController.js`/`customerService.js` (this role
  had neither before — `customerRoutes.js` only ever delegated to
  `addressController`/`wishlistController`) backing
  `PATCH /api/customer/me/payment-preference` (CUS-11, "how you'll pay") —
  `{ method: 'COD' }` or `{ method: 'BANK_TRANSFER', reference: {...} }`,
  no payment-processor integration, per §19's free-tier-only constraint.

- **F0 (frontend, design system foundation):** every token and primitive
  from `02-universal-design-system.md` §2-§13, built once. `index.css` now
  declares the shared neutral scale plus the three per-role token sets
  (Farmer/Delivery/Customer) as `[data-theme="..."]` CSS custom-property
  groups — applied once, at role-selection time, from the session (F2's
  job), never decided per-component. Admin's `--violet-450` slot is
  declared but no `--admin-*` theme is built, per §2.5. `components/ui/`
  gained `Button` (every variant/size/state in §7), `Input` (text/email/
  phone/select/textarea/search/numeric-stepper/date/toggle/checkbox — the
  §8 variants that share one field shell), plus `OtpInput` and
  `FileDropzone` as their own components since their interaction models
  (segmented auto-advance, drag-and-drop) don't fit that shared shell.
  `Card` exports the generic surface card plus the §9.1 onboarding-card
  parts (`OnboardingCard`, `StepDots`, `SelectionTile`, `SingleFieldBody`,
  `PaywallSection`) that F4's engine composes. `ProgressBar`, `Banner`,
  `Toast`, `Badge`, `Avatar` round out §11-§13. Everything is exported from
  `components/ui/index.js`. `AuthLayout.jsx` now reads `--surface-1`/
  `--surface-3` instead of a hardcoded color, so the same component serves
  pre-role screens and, once a role's `data-theme` is set, themed onboarding
  too, with no per-screen code change. Cascading select (Province → District)
  is a usage pattern of two `Input variant="select"` instances (F1 supplies
  the data), not a separate component. No page-specific logic anywhere in
  this batch — purely presentational, driven by props.
- **F4 (frontend):** `components/onboarding/OnboardingCardFlow.jsx` — the
  config-driven "one question per screen" engine, built against ID-01..03
  and reused unmodified by F6/F7/F8. Renders a top `ProgressBar` + back
  arrow + eyebrow + heading/subtext + one of `SelectionTile`/
  `SingleFieldBody`/checkbox `Input`/a `PaywallSection` escape hatch for
  future custom bodies, + skip link + full-width primary `Button` —
  `03-authentication-screens.md` §G's shared-component table for this
  screen family, not F0's `OnboardingCard` wrapper (that one's bottom step
  dots match §9.1's reference image instead, and stays reserved for
  non-linear forks like F5's `ROLE-01`). `pages/auth/identity/` expresses
  ID-01..03 as that config (`config.jsx`) plus a thin wiring page
  (`IdentityFlow.jsx`) that autosaves each field via B3's `PATCH
  /api/auth/me` as it's answered and hands off to `/onboarding/role` on
  the terms card. **Callout (outside this batch's own file list):**
  `completeIdentitySchema` (`authValidator.js`) and `authService.
  completeIdentity` were still B3's original all-four-fields-required
  shape, which rejects a single-field autosave PATCH outright — both were
  revised to accept and merge a partial body, the minimal change this
  batch's own "Done when" actually depended on. Separately, `api/auth.js`
  was missing `requestOtp`/`verifyOtp`/`googleAuth`/`getMe` entirely —
  F2/F3 code already imported them, so those calls were silently
  `undefined` before this batch; added them alongside the new
  `completeIdentity`/`selectRole` this batch and F5 need.