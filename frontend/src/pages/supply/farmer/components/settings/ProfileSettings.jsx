import React from 'react';
import { Camera, User, Mail, Phone, MapPin, Globe } from 'lucide-react';

export default function ProfileSettings({ profile, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Profile Information</h3>
        <p className="text-xs text-slate-500">Update your account identity, primary contact information, and time preferences.</p>
      </div>

      {/* Avatar & Cover Photo */}
      <div className="flex items-center gap-6">
        <div className="relative">
          <img
            src={profile.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"}
            alt="Profile Avatar"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-sm"
          />
          <button className="absolute -bottom-2 -right-2 p-2 bg-[#00875A] text-white rounded-xl shadow-md hover:bg-[#006C48] transition">
            <Camera size={12} />
          </button>
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800">{profile.fullName || 'Pasindu Dilmina'}</h4>
          <p className="text-xs text-slate-400">PNG or JPG up to 5MB. Recommended square size.</p>
          <div className="flex items-center gap-2 mt-2">
            <button className="px-3 py-1.5 bg-emerald-50 text-emerald-800 font-bold rounded-xl text-xs hover:bg-emerald-100 transition">
              Upload New
            </button>
            <button className="px-3 py-1.5 bg-slate-100 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-200 transition">
              Remove
            </button>
          </div>
        </div>
      </div>

      {/* Input Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Full Legal Name</label>
          <input
            type="text"
            value={profile.fullName || ''}
            onChange={(e) => onChange('fullName', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Email Address</label>
          <input
            type="email"
            value={profile.email || ''}
            onChange={(e) => onChange('email', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Phone Number</label>
          <input
            type="text"
            value={profile.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Time Zone</label>
          <select
            value={profile.timeZone || 'Asia/Colombo'}
            onChange={(e) => onChange('timeZone', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="Asia/Colombo">Sri Lanka Standard Time (GMT+5:30)</option>
            <option value="UTC">Coordinated Universal Time (UTC)</option>
            <option value="Asia/Singapore">Singapore Standard Time (GMT+8:00)</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Date Format</label>
          <select
            value={profile.dateFormat || 'YYYY-MM-DD'}
            onChange={(e) => onChange('dateFormat', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="YYYY-MM-DD">YYYY-MM-DD (2026-08-05)</option>
            <option value="DD/MM/YYYY">DD/MM/YYYY (05/08/2026)</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY (08/05/2026)</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Time Format</label>
          <select
            value={profile.timeFormat || '12-hour'}
            onChange={(e) => onChange('timeFormat', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="12-hour">12-Hour Clock (07:44 PM)</option>
            <option value="24-hour">24-Hour Clock (19:44)</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="font-bold text-slate-700 block mb-1">Primary Physical / Business Address</label>
          <input
            type="text"
            value={profile.address || ''}
            onChange={(e) => onChange('address', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="font-bold text-slate-700 block mb-1">Profile Biography / Notes</label>
          <textarea
            rows={3}
            value={profile.bio || ''}
            onChange={(e) => onChange('bio', e.target.value)}
            placeholder="Short introductory note..."
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}