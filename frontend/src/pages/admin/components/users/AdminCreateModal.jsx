import React, { useState } from 'react';
import { X, UserPlus } from 'lucide-react';

export default function AdminCreateModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', mobileNumber: '', department: '', permissions: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate({
      ...form,
      permissions: form.permissions.split(',').map(p => p.trim()).filter(Boolean),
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
          <button onClick={onClose} className="text-slate-300 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
          <p className="text-slate-500">Per policy, admin accounts are created only by existing admins — there's no self-registration.</p>
          <div className="grid grid-cols-2 gap-3">
            <Input label="First Name" name="firstName" value={form.firstName} onChange={handleChange} />
            <Input label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} />
          </div>
          <Input label="Email Address" type="email" name="email" value={form.email} onChange={handleChange} />
          <Input label="Mobile Number" name="mobileNumber" value={form.mobileNumber} onChange={handleChange} />
          <Input label="Department" name="department" value={form.department} onChange={handleChange} placeholder="e.g. Operations, Support" />
          <Input label="Permissions (comma-separated)" name="permissions" value={form.permissions} onChange={handleChange} placeholder="users:manage, orders:manage" />

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-[#1A1A2E] hover:bg-[#2A2A45] text-white font-bold rounded-xl transition">
              Create Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">{label}</span>
      <input
        {...props}
        required
        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-red-500 focus:outline-none"
      />
    </label>
  );
}
