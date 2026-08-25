import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import OnboardingCardFlow from '../../../components/onboarding/OnboardingCardFlow';
import { customerOnboardingSteps } from './steps';
import { createAddress, updatePreferences, updatePaymentPreference } from '../../../api/customer';
import { toE164MobileNumber } from '../../../utils/validators';
import { AuthContext } from '../../../context/AuthContext';
import { useThemeAttribute } from '../../../hooks/useThemeAttribute';

// F6 — Customer onboarding stack. Reuses F4's engine unmodified; this file
// owns only the Customer-specific persistence and routing.
//
// Bug-fix pass (see NOTES.md):
// - The address save now fires on `receiverPhone` (the new last field of
//   the sequence) and includes `phoneNumber` — addressValidator.js requires
//   it and nothing used to send it, so this call 400'd on every attempt.
// - `paymentPreference` no longer fires the save itself when BANK_TRANSFER
//   is chosen — the backend requires a `reference` object for that method,
//   which doesn't exist until the reference sub-steps are answered. COD
//   still saves immediately since it needs nothing further.
// - `handleFinish` now refreshes the session before navigating home, so
//   MainApp's route guard sees this account's current state instead of
//   whatever was cached from right after role selection.
export default function CustomerOnboarding() {
  const navigate = useNavigate();
  const { refreshSession } = useContext(AuthContext);
  useThemeAttribute('customer'); // was never set anywhere — see hooks/useThemeAttribute.js

  const handleStepComplete = async (patch, step, allValues) => {
    // Address fields are collected across CUS-05..11 but only persisted
    // once, on the final field of the sequence (receiver phone number).
    if (step.id === 'receiverPhone') {
      await createAddress({
        province: allValues.province,
        district: allValues.district,
        city: allValues.city,
        street: allValues.street,
        postalCode: allValues.postalCode,
        receiverName: allValues.receiverName,
        phoneNumber: toE164MobileNumber(allValues.receiverPhone),
        isDefault: true,
      });
      return;
    }

    if (step.id === 'paymentPreference') {
      if (patch.paymentPreference === 'COD') {
        await updatePaymentPreference({ method: 'COD' });
      }
      // BANK_TRANSFER is saved once the reference details below are in —
      // saving it here with no reference would 400.
      return;
    }

    if (step.id === 'referenceAccountNumber') {
      await updatePaymentPreference({
        method: 'BANK_TRANSFER',
        reference: {
          bankName: allValues.referenceBankName,
          branch: allValues.referenceBranch,
          accountHolder: allValues.referenceAccountHolder,
          accountNumber: allValues.referenceAccountNumber,
        },
      });
      return;
    }

    if (['buysFor', 'householdSize', 'deliveryDays'].includes(step.id)) {
      await updatePreferences(patch);
    }
    // addressIntro and the province/district/city/street/postalCode/receiver
    // steps are draft-only until the phone step persists the whole Address
    // at once — see the autosave rule in 01-authentication-flow.md.
  };

  const handleFinish = async () => {
    // '/' resolves through MainApp's role check to the Customer dashboard —
    // '/customer' isn't a route App.jsx defines. Refresh first so that
    // check runs against this account's latest state, not a session cached
    // from right after role selection.
    await refreshSession();
    navigate('/', { replace: true });
  };

  return (
    <OnboardingCardFlow
      steps={customerOnboardingSteps}
      onStepComplete={handleStepComplete}
      onFinish={handleFinish}
      onExit={() => navigate('/', { replace: true })}
    />
  );
}