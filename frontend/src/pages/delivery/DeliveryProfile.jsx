import React, { useState, useEffect, useCallback } from 'react';
import { Save, CheckCircle2, Loader2 } from 'lucide-react';
import ProfileNavTabs from './components/profile/ProfileNavTabs';
import PersonalInfoForm from './components/profile/PersonalInfoForm';
import VehicleDetailsForm from './components/profile/VehicleDetailsForm';
import LicenseDocumentCard from './components/profile/LicenseDocumentCard';
import { getMyProfile, completeProfile } from '../../api/delivery';

// Batch 3. Only vehicle/license/bank fields are actually saved — see
// PersonalInfoForm.jsx's comment for why personal info stays read-only
// (no backend endpoint exists to write those, for any portal).
export default function DeliveryProfile() {
  const [activeTab, setActiveTab] = useState('personal');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getMyProfile();
      setProfile(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleBankChange = (field, value) => {
    setProfile((prev) => ({ ...prev, bankAccount: { ...prev.bankAccount, [field]: value } }));
    setSaved(false);
  };

  const handleDocumentUploaded = (partner) => {
    setProfile((prev) => ({ ...prev, identityVerificationDocuments: partner.identityVerificationDocuments }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      // Only the fields deliveryProfileSchema actually accepts — sending
      // the whole flattened profile object would have Zod silently strip
      // everything else anyway (see that schema's own comment), but being
      // explicit here avoids relying on that behavior.
      const payload = {
        vehicleType: profile.vehicleType,
        vehicleNumber: profile.vehicleNumber,
        licenseNumber: profile.licenseNumber,
        licenseExpiry: profile.licenseExpiry,
        insuranceDetails: profile.insuranceDetails,
        yearsOfDrivingExperience: profile.yearsOfDrivingExperience,
        emergencyContact: profile.emergencyContact,
        deliveryZones: profile.deliveryZones,
        preferredWorkingHours: profile.preferredWorkingHours,
        bankAccount: profile.bankAccount
      };
      const updated = await completeProfile(payload);
      setProfile((prev) => ({ ...prev, ...updated }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400 gap-2">
        <Loader2 size={18} className="animate-spin" /> Loading profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center text-rose-600 text-sm font-semibold">
        {error || 'Profile could not be loaded'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <ProfileNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        {activeTab !== 'personal' && (
          <button
            onClick={handleSave}
            disabled={saving}
            className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-70 ${
              saved ? 'bg-emerald-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : saved ? <CheckCircle2 size={14} /> : <Save size={14} />}
            {saving ? 'Saving...' : saved ? 'Saved' : 'Save Changes'}
          </button>
        )}
      </div>

      {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

      {activeTab === 'personal' && (
        <PersonalInfoForm profile={profile} />
      )}
      {activeTab === 'vehicle' && (
        <VehicleDetailsForm profile={profile} onChange={handleChange} />
      )}
      {activeTab === 'documents' && (
        <LicenseDocumentCard profile={profile} onBankChange={handleBankChange} onDocumentUploaded={handleDocumentUploaded} />
      )}
    </div>
  );
}
