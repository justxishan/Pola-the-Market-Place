import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import OnboardingCardFlow from '../../../components/onboarding/OnboardingCardFlow';
import { identitySteps } from './config';
import { completeIdentity } from '../../../api/auth';
import { AuthContext } from '../../../context/AuthContext';
import { toE164MobileNumber } from '../../../utils/validators';

// Auth Redesign Batch F4 — the ID-01..03 sequence, resolved at
// /onboarding/identity (see App.jsx's getResumeRoute / route table). Thin
// on purpose: all step shape/copy/validation lives in config.jsx, all
// rendering lives in OnboardingCardFlow — this file's only job is wiring
// that generic engine to this specific data shape's persistence and
// navigation.
export default function IdentityFlow() {
  const navigate = useNavigate();
  const { loginState } = useContext(AuthContext);

  // Autosave: each ID-* card commits just the one field it collected, as
  // soon as it's answered — not batched until the end. B3's PATCH
  // /api/auth/me now accepts a partial body for exactly this reason (see
  // the callout on authValidator.js's completeIdentitySchema and
  // authService.completeIdentity — those two lines were the one change
  // outside this batch's own file list that this behavior actually needed).
  const handleStepComplete = async (patch) => {
    const payload = { ...patch };

    // Input's `phone` variant only ever hands back the raw digits typed
    // after its fixed "+94" chip (see Input.jsx) — reattach the prefix
    // here so what reaches the backend matches User.mobileNumber's stored
    // format and authValidator's `^\+?[0-9]{7,15}$` regex. Uses the shared
    // formatter (utils/validators.js) instead of a local regex — this used
    // to re-implement the same "strip non-digits, prefix +94" logic inline,
    // duplicating what F1 built as the one canonical version.
    if (payload.mobileNumber !== undefined) {
      payload.mobileNumber = toE164MobileNumber(payload.mobileNumber);
    }

    const { token, user } = await completeIdentity(payload);
    // Refreshes token/user AND re-fetches sessionState (loginState calls
    // refreshSession internally) — by the time ID-03 resolves,
    // sessionState.hasIdentity is true and App.jsx's route guard agrees
    // with the explicit navigate() below rather than fighting it.
    loginState(user, token);
  };

  const handleFinish = () => {
    navigate('/onboarding/role', { replace: true });
  };

  const handleExit = () => {
    navigate('/auth/sign-in', { replace: true });
  };

  return (
    <OnboardingCardFlow
      steps={identitySteps}
      onStepComplete={handleStepComplete}
      onFinish={handleFinish}
      onExit={handleExit}
    />
  );
}