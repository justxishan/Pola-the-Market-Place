import API from './axios';

// Phase 1 / Step 3 (Forgot/Reset Password).
export const forgotPassword = async (email) => {
  const { data } = await API.post('/auth/forgot-password', { email });
  return data;
};

export const resetPassword = async ({ email, otp, newPassword }) => {
  const { data } = await API.post('/auth/reset-password', { email, otp, newPassword });
  return data;
};
