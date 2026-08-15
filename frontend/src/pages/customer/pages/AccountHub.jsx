import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import AccountNavTabs from '../components/account/AccountNavTabs';
import ProfileSection from '../components/account/ProfileSection';
import AddressList from '../components/account/AddressList';
import AddressFormModal from '../components/account/AddressFormModal';
import SecuritySection from '../components/account/SecuritySection';

export default function AccountHub({
  profile,
  onUpdateProfile,
  addresses,
  addressesLoading = false,
  onAddAddress,
  onUpdateAddress,
  onDeleteAddress,
  onSetDefaultAddress,
}) {
  const [activeTab, setActiveTab] = useState('profile');
  const [profileDraft, setProfileDraft] = useState(profile);
  const [toast, setToast] = useState(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  useEffect(() => {
    setProfileDraft(profile);
  }, [profile]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleProfileChange = (field, value) => {
    setProfileDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleProfileSave = () => {
    onUpdateProfile(profileDraft);
    showToast('Profile updated successfully.');
  };

  const openAddAddress = () => {
    setEditingAddress(null);
    setAddressModalOpen(true);
  };

  const openEditAddress = (addr) => {
    setEditingAddress(addr);
    setAddressModalOpen(true);
  };

  // Phase 1 / Step 4: address CRUD now hits the real API via BuyerLayout's
  // handlers, which throw on failure — only close the modal / show the
  // success toast once the request actually succeeds.
  const handleAddressSave = async (addr) => {
    try {
      if (editingAddress) {
        await onUpdateAddress(addr);
        showToast('Address updated.');
      } else {
        await onAddAddress(addr);
        showToast('Address added.');
      }
      setAddressModalOpen(false);
      setEditingAddress(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save address. Please try again.');
    }
  };

  const handleAddressDelete = async (addressId) => {
    try {
      await onDeleteAddress(addressId);
      showToast('Address removed.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not remove address. Please try again.');
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await onSetDefaultAddress(addressId);
      showToast('Default address updated.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update default address. Please try again.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#002E23] text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-2.5 text-xs font-bold">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-black text-slate-900">My Account</h1>
        <p className="text-sm text-slate-500">Manage your profile, delivery addresses, and login security.</p>
      </div>

      <AccountNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'profile' && (
        <ProfileSection
          profile={profileDraft}
          onChange={handleProfileChange}
          onSave={handleProfileSave}
        />
      )}

      {activeTab === 'addresses' && (
        <AddressList
          addresses={addresses}
          loading={addressesLoading}
          onAdd={openAddAddress}
          onEdit={openEditAddress}
          onDelete={handleAddressDelete}
          onSetDefault={handleSetDefault}
        />
      )}

      {activeTab === 'security' && (
        <SecuritySection
          email={profile.email}
          onChangePassword={() => showToast('Password updated successfully.')}
        />
      )}

      {addressModalOpen && (
        <AddressFormModal
          address={editingAddress}
          onClose={() => { setAddressModalOpen(false); setEditingAddress(null); }}
          onSave={handleAddressSave}
        />
      )}
    </div>
  );
}
