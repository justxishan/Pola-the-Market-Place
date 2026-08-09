import React from 'react';
import { Camera, Mail, Phone } from 'lucide-react';

const genderOptions = ['Male', 'Female', 'Other', 'Prefer_not_to_say'];
const languageOptions = ['English', 'Sinhala', 'Tamil'];

export default function ProfileSection({ profile, onChange, onSave }) {
  const initials = `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Profile Information</h3>
        <p className="text-xs text-slate-500">Update your name, contact details, and shopping preferences.</p>
      </div>

      <div className="flex items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-[#00875A] text-white flex items-center justify-center text-2xl font-black shadow-sm">
            {initials || 'U'}
          </div>
          <button className="absolute -bottom-2 -right-2 p-2 bg-white text-slate-600 border border-slate-200 rounded-xl shadow-md hover:bg-slate-50 transition">
            <Camera size={12} />
          </button>
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800">{profile.firstName} {profile.lastName}</h4>
          <p className="text-xs text-slate-400">
            Member since {new Date(profile.memberSince).toLocaleDateString('en-LK', { year: 'numeric', month: 'long' })}
          </p>
          <p className="text-xs text-emerald-700 font-semibold mt-1">{profile.loyaltyPoints} loyalty points</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">First Name</label>
          <input
            type="text"
            value={profile.firstName || ''}
            onChange={(e) => onChange('firstName', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Last Name</label>
          <input
            type="text"
            value={profile.lastName || ''}
            onChange={(e) => onChange('lastName', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1 flex items-center gap-1">
            <Mail size={12} /> Email Address
          </label>
          <input
            type="email"
            value={profile.email || ''}
            onChange={(e) => onChange('email', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1 flex items-center gap-1">
            <Phone size={12} /> Mobile Number
          </label>
          <input
            type="text"
            value={profile.mobileNumber || ''}
            onChange={(e) => onChange('mobileNumber', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Alternate Phone</label>
          <input
            type="text"
            value={profile.alternatePhone || ''}
            onChange={(e) => onChange('alternatePhone', e.target.value)}
            placeholder="Optional"
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Date of Birth</label>
          <input
            type="date"
            value={profile.dateOfBirth || ''}
            onChange={(e) => onChange('dateOfBirth', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Gender</label>
          <select
            value={profile.gender || 'Prefer_not_to_say'}
            onChange={(e) => onChange('gender', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            {genderOptions.map((g) => (
              <option key={g} value={g}>{g.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Preferred Language</label>
          <select
            value={profile.preferredLanguage || 'English'}
            onChange={(e) => onChange('preferredLanguage', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            {languageOptions.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end pt-2 border-t border-slate-100">
        <button
          onClick={onSave}
          className="px-5 py-2.5 bg-[#00875A] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}