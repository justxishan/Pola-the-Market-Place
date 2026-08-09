import React from 'react';
import { Camera } from 'lucide-react';

export default function PersonalInfoForm({ profile, onChange, onAddressChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Personal Information</h3>
        <p className="text-xs text-slate-500">Your identity and contact details, used for account verification and dispatch communication.</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative">
          <img
            src={profile.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.firstName + ' ' + profile.lastName)}&background=0B1B33&color=fff`}
            alt="Profile"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-500 shadow-sm"
          />
          <button className="absolute -bottom-2 -right-2 p-2 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition">
            <Camera size={12} />
          </button>
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800">{profile.firstName} {profile.lastName}</h4>
          <p className="text-xs text-slate-400">PNG or JPG up to 5MB. Recommended square size.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <Field label="First Name" value={profile.firstName} onChange={(v) => onChange('firstName', v)} />
        <Field label="Last Name" value={profile.lastName} onChange={(v) => onChange('lastName', v)} />
        <Field label="Email Address" type="email" value={profile.email} onChange={(v) => onChange('email', v)} />
        <Field label="Mobile Number" value={profile.mobileNumber} onChange={(v) => onChange('mobileNumber', v)} />
        <Field label="Alternate Phone" value={profile.alternatePhone} onChange={(v) => onChange('alternatePhone', v)} />
        <Field label="Date of Birth" type="date" value={profile.dateOfBirth} onChange={(v) => onChange('dateOfBirth', v)} />

        <div>
          <label className="font-bold text-slate-700 block mb-1">Gender</label>
          <select
            value={profile.gender}
            onChange={(e) => onChange('gender', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
            <option value="Prefer_not_to_say">Prefer not to say</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Preferred Language</label>
          <select
            value={profile.preferredLanguage}
            onChange={(e) => onChange('preferredLanguage', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="English">English</option>
            <option value="Sinhala">Sinhala</option>
            <option value="Tamil">Tamil</option>
          </select>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 space-y-4">
        <h4 className="text-sm font-extrabold text-slate-800">Home Address</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <Field label="Street Address" value={profile.address.streetAddress} onChange={(v) => onAddressChange('streetAddress', v)} />
          <Field label="City" value={profile.address.city} onChange={(v) => onAddressChange('city', v)} />
          <Field label="State / Province" value={profile.address.state} onChange={(v) => onAddressChange('state', v)} />
          <Field label="Postal Code" value={profile.address.postalCode} onChange={(v) => onAddressChange('postalCode', v)} />
          <Field label="Country" value={profile.address.country} onChange={(v) => onAddressChange('country', v)} />
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="font-bold text-slate-700 block mb-1">{label}</label>
      <input
        type={type}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
      />
    </div>
  );
}