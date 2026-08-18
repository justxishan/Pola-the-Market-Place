import React, { useState } from 'react';
import { X, UserPlus, Loader2 } from 'lucide-react';

// Admin Portal Batch 6 — User Management. Wired to the real
// POST /api/admin/users call (via UserManagementHub.jsx). `password` is a
// new field vs. the earlier mock version — the real backend creates an
// actual login-capable Admin account via authService.registerUser's
// mechanics, so it needs one. `loading`/`error` are new too, for the same
// reason RejectionReasonModal grew them in Batch 5: the mock version could
// resolve instantly with local state, a real API call can't.
export default function AdminCreateModal({ loading = false, error = '', onClose, onCreate }) {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', mobileNumber: '', password: '', department: '', permissions: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading) return;
    onCreate({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      mobileNumber: form.mobileNumber.trim(),
      password: form.password,
      department: form.department.trim() || undefined,
      permissions: form.permissions.trim()
        ? form.permissions.split(',').map((p) => p.trim()).filter(Boolean)
        : undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-center justify-between border-b border-slate-100 bg-[#1A1A2E] text-white">
          <div className="flex items-center gap-2">
            <UserPlus size={18} />
            <h3 className="font-bold text-sm">Create New Admin Account</h3>
          </div>
          <button type="button" onClick={onClose} disabled={loading} className="text-slate-300 hover:text-white disabled:opacity-40">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs max-h-[65vh] overflow-y-auto">
          <p className="text-slate-500">Per policy, admin accounts are created only by existing admins — there's no self-registration.</p>

          {error && (
            <div className="p-2.5 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Input label="First Name" name="firstName" value={form.firstName} onChange={handleChange} disabled={loading} />
            <Input label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} disabled={loading} />
          </div>
          <Input label="Email Address" type="email" name="email" value={form.email} onChange={handleChange} disabled={loading} />
          <Input label="Mobile Number" name="mobileNumber" value={form.mobileNumber} onChange={handleChange} disabled={loading} placeholder="e.g. 0771234567" />
          <Input label="Temporary Password" type="password" name="password" value={form.password} onChange={handleChange} disabled={loading} placeholder="8+ chars, upper/lower/number/symbol" />
          <Input label="Department" name="department" value={form.department} onChange={handleChange} disabled={loading} placeholder="e.g. Operations, Support" required={false} />
          <Input label="Permissions (comma-separated)" name="permissions" value={form.permissions} onChange={handleChange} disabled={loading} placeholder="users:manage, orders:manage" required={false} />

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} disabled={loading} className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition disabled:opacity-40">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-[#1A1A2E] hover:bg-[#2A2A45] text-white font-bold rounded-xl transition disabled:opacity-40 flex items-center gap-1.5">
              {loading && <Loader2 size={12} className="animate-spin" />}
              Create Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Input({ label, required = true, ...props }) {
  return (
    <label className="block">
      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">{label}</span>
      <input
        {...props}
        required={required}
        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-red-500 focus:outline-none disabled:bg-slate-100"
      />
    </label>
  );
}
