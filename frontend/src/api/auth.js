import API from './axios';

// Auth Redesign Batch B2 — passwordless front door (AUTH-01/02/03).
export const requestOtp = async (email) => {
  const { data } = await API.post('/auth/request-otp', { email });
  return data; // { message }
};

export const verifyOtp = async ({ email, otp }) => {
  const { data } = await API.post('/auth/verify-otp', { email, otp });
  return data; // { message, token, user }
};

export const googleAuth = async (googleToken) => {
  const { data } = await API.post('/auth/google', { googleToken });
  return data; // { message, token, user }
};

// Auth Redesign Batch B3 — identity completion, role selection, resume
// state. `completeIdentity` accepts a partial body — see the callout on
// authValidator.js's completeIdentitySchema — so F4's OnboardingCardFlow
// can save one ID-* field at a time instead of batching until ID-03.
export const completeIdentity = async (updates) => {
  const { data } = await API.patch('/auth/me', updates);
  return data; // { message, token, user }
};

// Not called yet — F5 (Role selection screen) is the first consumer — but
// added alongside the rest of this batch of endpoints rather than leaving
// a third gap the same way requestOtp/verifyOtp/googleAuth were left.
export const selectRole = async (roleName) => {
  const { data } = await API.post('/auth/select-role', { roleName });
  return data; // { message, token, user }
};

export const getMe = async () => {
  const { data } = await API.get('/auth/me');
  return data; // { id, email, firstName, lastName, hasIdentity, hasRole, role, profileComplete }
};