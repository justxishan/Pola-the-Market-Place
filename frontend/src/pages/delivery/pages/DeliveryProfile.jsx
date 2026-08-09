import React, { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import ProfileNavTabs from '../components/profile/ProfileNavTabs';
import PersonalInfoForm from '../components/profile/PersonalInfoForm';
import VehicleDetailsForm from '../components/profile/VehicleDetailsForm';
import LicenseDocumentCard from '../components/profile/LicenseDocumentCard';
import { deliveryPartnerProfile } from '../../../data/deliveryMockData';

export default function DeliveryProfile() {
  const [activeTab, setActiveTab] = useState('personal');
  const [profile, setProfile] = useState(deliveryPartnerProfile);
  const [saved, setSaved] = useState(false);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleAddressChange = (field, value) => {
    setProfile((prev) => ({ ...prev, address: { ...prev.address, [field]: value } }));
    setSaved(false);
  };

  const handleBankChange = (field, value) => {
    setProfile((prev) => ({ ...prev, bankAccount: { ...prev.bankAccount, [field]: value } }));
    setSaved(false);
  };

  const handleSave = () => {
    // TODO: wire to a real PATCH endpoint once the backend route exists
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <ProfileNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <button
          onClick={handleSave}
          className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
            saved ? 'bg-emerald-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {saved ? <CheckCircle2 size={14} /> : <Save size={14} />}
          {saved ? 'Saved' : 'Save Changes'}
        </button>
      </div>

      {activeTab === 'personal' && (
        <PersonalInfoForm profile={profile} onChange={handleChange} onAddressChange={handleAddressChange} />
      )}
      {activeTab === 'vehicle' && (
        <VehicleDetailsForm profile={profile} onChange={handleChange} />
      )}
      {activeTab === 'documents' && (
        <LicenseDocumentCard profile={profile} onBankChange={handleBankChange} />
      )}
    </div>
  );
}