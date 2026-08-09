// src/components/farm/FarmCreateDrawer.jsx
import React, { useState } from 'react';
import { X, Plus, Loader2, Sprout } from 'lucide-react';

export const FarmCreateDrawer = ({ isOpen, onClose, onCreate, isSaving }) => {
  const [formData, setFormData] = useState({
    name: '',
    farmerName: '',
    farmingType: 'Organic / GAP Certified',
    district: 'Dambulla',
    province: 'Central Province',
    hubDistance: '10 km from Dambulla DEC',
    phone: '',
    email: '',
    address: '',
    establishedYear: '2026',
    bio: '',
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-xl bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Add New Farm</h2>
              <p className="text-xs text-slate-400">Register a new farm plot or trading entity</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          <div>
            <label className="text-slate-400 block mb-1 font-medium">Farm Business Name *</label>
            <input 
              type="text"
              name="name"
              required
              placeholder="e.g. Mahaweli Direct Organics"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 block mb-1 font-medium">Lead Farmer Name *</label>
              <input 
                type="text"
                name="farmerName"
                required
                placeholder="Manager / Farmer Name"
                value={formData.farmerName}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 font-medium">Farming Practice</label>
              <select
                name="farmingType"
                value={formData.farmingType}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="Organic / GAP Certified">Organic / GAP Certified</option>
                <option value="Conventional Commercial">Conventional Commercial</option>
                <option value="Hydroponic / Greenhouse">Hydroponic / Greenhouse</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 block mb-1 font-medium">District</label>
              <input 
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 font-medium">Hub Proximity</label>
              <input 
                type="text"
                name="hubDistance"
                placeholder="e.g. 12 km from Dambulla DEC"
                value={formData.hubDistance}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 block mb-1 font-medium">Contact Phone *</label>
              <input 
                type="text"
                name="phone"
                required
                placeholder="+94 77 000 0000"
                value={formData.phone}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 font-medium">Business Email</label>
              <input 
                type="email"
                name="email"
                placeholder="farm@domain.lk"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1 font-medium">Address</label>
            <input 
              type="text"
              name="address"
              placeholder="Physical farm location"
              value={formData.address}
              onChange={handleChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1 font-medium">Farm Description / Bio</label>
            <textarea 
              rows={3}
              name="bio"
              placeholder="Describe primary agricultural products and harvest capacity..."
              value={formData.bio}
              onChange={handleChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold transition shadow-lg shadow-emerald-500/20"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Create Farm Listing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};