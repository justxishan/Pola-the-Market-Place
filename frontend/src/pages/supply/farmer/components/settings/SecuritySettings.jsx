import React from 'react';
import { Key, ShieldCheck, Smartphone, Lock, AlertTriangle, LogOut } from 'lucide-react';

export default function SecuritySettings({ security, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Security & Credentials</h3>
        <p className="text-xs text-slate-500">Manage multi-factor authentication, passkeys, and account password updates.</p>
      </div>

      {/* Change Password Card */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
        <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5">
          <Key size={14} className="text-emerald-700" /> Password Change
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="password"
            placeholder="Current Password"
            className="p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="password"
            placeholder="New Password"
            className="p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            className="p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* 2FA & Passkeys */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
          <div className="space-y-1">
            <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-emerald-700" /> Two-Factor Authentication (2FA)
            </span>
            <p className="text-slate-500 text-[11px]">Require authenticator app code on login.</p>
          </div>
          <input
            type="checkbox"
            checked={security.twoFactorEnabled || false}
            onChange={(e) => onChange('twoFactorEnabled', e.target.checked)}
            className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
          />
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
          <div className="space-y-1">
            <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
              <Smartphone size={16} className="text-emerald-700" /> Passkeys (Biometric Login)
            </span>
            <p className="text-slate-500 text-[11px]">Use Touch ID or Windows Hello hardware key.</p>
          </div>
          <button className="px-3 py-1.5 bg-emerald-700 text-white font-bold rounded-xl text-xs hover:bg-emerald-800 transition">
            Configure
          </button>
        </div>
      </div>

      {/* Session Timeout Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Session Inactivity Timeout</label>
          <select
            value={security.sessionTimeout || '30m'}
            onChange={(e) => onChange('sessionTimeout', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          >
            <option value="15m">15 Minutes</option>
            <option value="30m">30 Minutes (Recommended)</option>
            <option value="1h">1 Hour</option>
            <option value="4h">4 Hours</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Recovery Phone Number</label>
          <input
            type="text"
            value={security.recoveryPhone || '+94 77 *** 4567'}
            onChange={(e) => onChange('recoveryPhone', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          />
        </div>
      </div>

      {/* Emergency Logout Action */}
      <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
        <div>
          <span className="font-bold text-slate-800 block">Revoke Active Login Sessions</span>
          <span className="text-slate-400">Instantly sign out from all browsers except this current device.</span>
        </div>
        <button className="px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded-xl transition flex items-center gap-1.5">
          <LogOut size={13} /> Sign Out All Devices
        </button>
      </div>
    </div>
  );
}