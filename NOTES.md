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
