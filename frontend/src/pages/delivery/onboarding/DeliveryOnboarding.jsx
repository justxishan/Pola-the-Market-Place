import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import OnboardingCardFlow from '../../../components/onboarding/OnboardingCardFlow';
import { deliveryOnboardingSteps } from './steps';
import { updateVehicleDetails, updateBankAccount, uploadLicenseDocument } from '../../../api/delivery';
import { AuthContext } from '../../../context/AuthContext';
import { useThemeAttribute } from '../../../hooks/useThemeAttribute';

// F8 — Delivery onboarding stack. Net-new capability, no prior
// delivery-registration screen to retire, but reuses F4's engine unmodified
// (fixed skip/continue footer, real per-step section tag, decorative icon
// background) — same as F6/F7.
//
// Bug-fix pass (see NOTES.md):
// - The vehicle/license save was sending three field names
//   (vehicleRegistrationNumber, licenseExpiryDate, yearsOfExperience) that
//   don't match vehicleDetailsSchema on the backend (vehicleNumber,
//   licenseExpiry, yearsOfDrivingExperience) — "Save vehicle & license"
//   400'd every time. Fixed below (and renamed to match in steps.jsx).
// - The bank-account save had the same accountHolderName/accountHolder
//   mismatch as Farmer's.
// - `onExit` navigated to `/delivery` — a route App.jsx never defines
//   (this file's own old comment on `handleFinish`, one function below,
//   already said as much) — landing on a blank page. Now goes to `/`, same
//   as Customer/Farmer.
// - `handleFinish` now refreshes the session before navigating home.
export default function DeliveryOnboarding() {
  const navigate = useNavigate();
  const { refreshSession } = useContext(AuthContext);
  useThemeAttribute('delivery'); // was never set anywhere — see hooks/useThemeAttribute.js

  const handleStepComplete = async (patch, step, allValues) => {
    // DEL-01/02 personalization: cosmetic only, same flagged gap as F6/F7 —
    // B4's schema list is vehicleDetailsSchema / bank only, no delivery
    // preferences endpoint. No network call for these two steps.

    // DEL-04..11 — persist the whole vehicle & license section once, on its
    // last field (delivery zones), mirroring the farm-details pattern.
    if (step.id === 'deliveryZones') {
      await updateVehicleDetails({
        vehicleType: allValues.vehicleType,
        vehicleNumber: allValues.vehicleNumber,
        licenseNumber: allValues.licenseNumber,
        licenseExpiry: allValues.licenseExpiry,
        insuranceDetails: allValues.insuranceDetails,
        yearsOfDrivingExperience: allValues.yearsOfDrivingExperience,
        emergencyContact: allValues.emergencyContact,
        deliveryZones: allValues.deliveryZones || [],
      });
      return;
    }

    // DEL-12 — document upload is its own independent route, same as
    // FRM-15/uploadVerificationDocument.
    if (step.id === 'licenseDocument') {
      if (patch.licenseDocument) {
        await uploadLicenseDocument(patch.licenseDocument);
      }
      return;
    }

    // DEL-13 — persist the whole bank-account section once, on Save.
    if (step.id === 'accountNumber') {
      await updateBankAccount({
        bankName: allValues.bankName,
        branch: allValues.branch,
        accountHolder: allValues.accountHolder,
        accountNumber: allValues.accountNumber,
      });
      return;
    }
    // Every other step (intros, individual fields before a section's last
    // card) is draft-only in flow state until its section's save fires above.
  };

  const handleFinish = async () => {
    // '/' resolves through MainApp's role check to the Delivery dashboard —
    // '/delivery' isn't a route App.jsx defines. Refresh first so that
    // check (and the dashboard's own completion banner) sees this
    // account's latest vehicle/bank state.
    await refreshSession();
    navigate('/', { replace: true });
  };

  return (
    <OnboardingCardFlow
      steps={deliveryOnboardingSteps}
      onStepComplete={handleStepComplete}
      onFinish={handleFinish}
      onExit={() => navigate('/', { replace: true })}
    />
  );
}