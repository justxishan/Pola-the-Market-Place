// Cleanup Phase 1. One canonical way to create an HTTP error anywhere in
// the backend. Before this, the same idea ("throw an Error with an
// HTTP status code attached") was expressed three different ways across
// the codebase: local const factories redefined independently in 9+
// service files, `handleError`'s controller-side counterpart redefined in
// 10 controllers, and authController.js/authService.js inlining
// `new Error(...); error.statusCode = N; throw error;` by hand instead of
// using a factory at all.
//
// Every factory here just builds a plain Error with a .statusCode
// property — callers still `throw` it exactly as before. This file
// changes where the factory lives, not the error-handling contract
// (handleError.js still reads error.statusCode the same way it always did).
const badRequest = (message) => { const e = new Error(message); e.statusCode = 400; return e; };
// Added during this cleanup pass (not in the original Phase 1 write-up's
// list of four) — authService.js's two "Invalid credentials" throws are
// genuinely 401s, not 400s, so folding them into badRequest would have
// been a silent behavior change. Same reasoning as `conflict` before this
// cleanup: a real, currently-used status code that didn't have a shared
// factory yet.
const unauthorized = (message) => { const e = new Error(message); e.statusCode = 401; return e; };
const notFound = (message) => { const e = new Error(message); e.statusCode = 404; return e; };
const conflict = (message) => { const e = new Error(message); e.statusCode = 409; return e; };
// Not used anywhere yet — included for completeness, so the next service
// that needs a 403 reaches for this instead of inventing a new style (the
// same reasoning `conflict` was added for, before it had its first caller
// outside reviewService.js).
const forbidden = (message) => { const e = new Error(message); e.statusCode = 403; return e; };

module.exports = { badRequest, unauthorized, notFound, conflict, forbidden };
