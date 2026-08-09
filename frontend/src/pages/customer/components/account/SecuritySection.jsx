import React, { useState } from 'react';
import { Key, ShieldCheck, Mail, CheckCircle2 } from 'lucide-react';

export default function SecuritySection({ email, onChangePassword }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
    setSuccess(false);
  };

  const handleSubmit = () => {
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setError('Please fill in all password fields.');
      return;
    }
    if (form.newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    onChangePassword();
    setSuccess(true);
    setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Login & Security</h3>
        <p className="text-xs text-slate-500">Manage the password used to sign in to your account.</p>
      </div>

      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3 text-xs">
        <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700"><Mail size={16} /></div>
        <div>
          <p className="font-bold text-slate-800">{email}</p>
          <p className="text-slate-500">Signed-in email address</p>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5 text-xs">
          <Key size={14} className="text-emerald-700" /> Change Password
        </h4>

        {error && (
          <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-xl">{error}</div>
        )}
        {success && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium rounded-xl flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Password updated successfully.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input
            type="password" name="currentPassword" placeholder="Current Password"
            value={form.currentPassword} onChange={handleChange}
            className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <input
            type="password" name="newPassword" placeholder="New Password"
            value={form.newPassword} onChange={handleChange}
            className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <input
            type="password" name="confirmPassword" placeholder="Confirm New Password"
            value={form.confirmPassword} onChange={handleChange}
            className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-[#00875A] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition"
          >
            <ShieldCheck size={14} /> Update Password
          </button>
        </div>
      </div>
    </div>
  );
}