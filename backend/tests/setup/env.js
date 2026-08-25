// Auth Redesign Batch B2 (bugfix). Loads backend/.env before any test file
// runs, so utils/authUtils.generateToken — used by authService's
// register/login/OTP/Google/identity/role paths — always has a JWT_SECRET
// to sign with. dotenv.config() is normally only called by server.js at
// boot, and the test suite never boots server.js, so nothing was loading
// environment variables for tests before this. That went unnoticed until
// Batch B2 added the first tests that actually exercise a path calling
// generateToken (registerUser/loginUser had no test coverage before this
// either, so this gap predates B2 — B2 is just what surfaced it).
require('dotenv').config();

// Tests never need a *real* secret, just a stable one to sign/verify
// tokens with — fall back to a fixed test-only value if the environment
// (or a missing .env file, e.g. in CI) doesn't already provide one.
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test-jwt-secret-do-not-use-in-production';
}
if (!process.env.GOOGLE_CLIENT_ID) {
  process.env.GOOGLE_CLIENT_ID = 'test-google-client-id';
}
