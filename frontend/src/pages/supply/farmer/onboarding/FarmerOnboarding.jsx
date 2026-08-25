import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import OnboardingCardFlow from '../../../../components/onboarding/OnboardingCardFlow';
import { farmerOnboardingSteps } from './steps';
import { updateFarmDetails, updateVerification, updateBankAccount, uploadVerificationDocument } from '../../../../api/farmer';
import { AuthContext } from '../../../../context/AuthContext';
import { useThemeAttribute } from '../../../../hooks/useThemeAttribute';

// F7 — Farmer onboarding stack. Reuses F4's engine unmodified (same fixed
// skip/continue footer, same real per-step section tag, same decorative
// icon background as F6). This is the batch that actually proves B4's
// section-split was worth doing: farm-details, verification, and
// bank-account each save independently, at the end of their own card
// sequence, against their own endpoint — skipping one never blocks or
// clears the others.
//
// Bug-fix pass (see NOTES.md): the bank-account save was sending
// `accountHolderName`, but bankAccountSchema on the backend validates
// `accountHolder` — every save 400'd on a missing required field. Fixed
// below (and the field itself renamed to match, in steps.jsx). `handleFinish`
// also now refreshes the session before navigating — see App.jsx's
// `getResumeRoute` note for why a stale session mattered a lot more for
// Farmer/Delivery than it did for Customer.
export default function FarmerOnboarding() {
  const navigate = useNavigate();
  const { refreshSession } = useContext(AuthContext);
  useThemeAttribute('farmer'); // was never set anywhere — see hooks/useThemeAttribute.js

  const handleStepComplete = async (patch, step, allValues) => {
    // FRM-01..03 personalization: cosmetic only, per the screens doc. B4
    // doesn't define a farmer preferences endpoint (its schema list is
    // farmDetailsSchema / farmVerificationSchema / bankAccountSchema only)
    // — flagging that gap here rather than silently guessing a shape, the
    // same way 03-authentication-screens.md flags FRM-09 as an added step.
    // No network call for these three steps until that endpoint exists.

    // FRM-05..11 — persist the whole farm-details section once, on its
    // last field (mirrors CUS-10's "save the whole address on the last
    // field" pattern).
    if (step.id === 'farmRegistrationNumber') {
      await updateFarmDetails({
        farmName: allValues.farmName,
        farmAddress: allValues.farmAddress,
        farmSize: allValues.farmSize,
        farmingType: allValues.farmingType,
        cropCategories: allValues.cropCategories || [],
        yearsOfExperience: allValues.yearsOfExperience,
        farmRegistrationNumber: allValues.farmRegistrationNumber,
      });
      return;
    }

    // FRM-13..15 — verification. The document itself uploads through the
    // existing independent POST /api/farmers/me/documents route (per B4's
    // note that this route "stays as-is"); nationalId/emergencyContact
    // save together right after, once both are in hand.
    if (step.id === 'verificationDocument') {
      if (patch.verificationDocument) {
        await uploadVerificationDocument(patch.verificationDocument);
      }
      await updateVerification({
        nationalId: allValues.nationalId,
        emergencyContact: allValues.emergencyContact,
      });
      return;
    }

    // FRM-17..20 — persist the whole bank-account section once, on Save.
    if (step.id === 'accountNumber') {
      await updateBankAccount({
        bankName: allValues.bankName,
        branch: allValues.branch,
        accountHolder: allValues.accountHolder,
        accountNumber: allValues.accountNumber,
      });
      return;
    }
    // Every other step (intros, individual farm/bank fields collected
    // before the section's last card) is draft-only in flow state until
    // its section's save fires above.
  };

  const handleFinish = async () => {
    // '/' resolves through MainApp's role check to the Farmer dashboard —
    // '/farmer' isn't a route App.jsx defines. Refresh first so that check
    // (and the dashboard's own completion banner) sees this account's
    // latest farm-details/verification/bank-account state rather than a
    // session cached from right after role selection.
    await refreshSession();
    navigate('/', { replace: true });
  };

  return (
    <OnboardingCardFlow
      steps={farmerOnboardingSteps}
      onStepComplete={handleStepComplete}
      onFinish={handleFinish}
      onExit={() => navigate('/', { replace: true })}
    />
  );
}