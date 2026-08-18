import React from 'react';

// Batch 3. These are User-level fields (firstName/lastName/email/mobile/
// address/etc.), not DeliveryPartner fields — and there is no "update my
// user profile" endpoint anywhere in this codebase yet, for ANY portal
// (checked: Customer, Farmer, and Delivery all have the same gap). Rather
// than let this form silently pretend a save works when nothing would
// actually persist, every field here is read-only, with the same "contact
// someone else to change this" pattern LicenseDocumentCard.jsx already
// uses for its verification documents. Wiring a real update path is future
// work, not something to fake here.
//
// Values themselves ARE real now (deliveryService.getMyProfile populates
// and flattens the owning User's fields onto the DeliveryPartner response
// — see that function's own comment) — this form just can't write them.
export default function PersonalInfoForm({ profile }) {
  const address = profile.address || {};

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Personal Information</h3>
        <p className="text-xs text-slate-500">Your identity and contact details, used for account verification and dispatch communication.</p>
      </div>

      <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-[11px] text-amber-700 font-semibold">
        These details are read-only here. Contact support to update your personal information.
      </div>

      <div className="flex items-center gap-6">
        <img
          src={profile.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.firstName + ' ' + profile.lastName)}&background=0B1B33&color=fff`}
          alt="Profile"
          className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-500 shadow-sm"
        />
        <div>
          <h4 className="text-sm font-bold text-slate-800">{profile.firstName} {profile.lastName}</h4>
          <p className="text-xs text-slate-400">{profile.mobileNumber}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <ReadOnlyField label="First Name" value={profile.firstName} />
        <ReadOnlyField label="Last Name" value={profile.lastName} />
        <ReadOnlyField label="Email Address" value={profile.email} />
        <ReadOnlyField label="Mobile Number" value={profile.mobileNumber} />
        <ReadOnlyField label="Alternate Phone" value={profile.alternatePhone} />
        <ReadOnlyField
          label="Date of Birth"
          value={profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString('en-LK') : ''}
        />
        <ReadOnlyField label="Gender" value={(profile.gender || '').replace('_', ' ')} />
        <ReadOnlyField label="Preferred Language" value={profile.preferredLanguage} />
      </div>

      <div className="pt-4 border-t border-slate-100 space-y-4">
        <h4 className="text-sm font-extrabold text-slate-800">Home Address</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <ReadOnlyField label="Street Address" value={address.streetAddress} />
          <ReadOnlyField label="City" value={address.city} />
          <ReadOnlyField label="State / Province" value={address.state} />
          <ReadOnlyField label="Postal Code" value={address.postalCode} />
          <ReadOnlyField label="Country" value={address.country} />
        </div>
      </div>
    </div>
  );
}

function ReadOnlyField({ label, value }) {
  return (
    <div>
      <label className="font-bold text-slate-700 block mb-1">{label}</label>
      <input
        type="text"
        value={value || ''}
        readOnly
        disabled
        className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-500 cursor-not-allowed"
      />
    </div>
  );
}
