import React, { useState } from 'react';
import { X, MapPin } from 'lucide-react';
import { provinces, districtsForProvince } from '../../../../utils/locations';

// Bug-fix pass (see NOTES.md) — this used to import a flat, unrelated
// `districts` list from customerAccountMockData.js and let District be
// picked totally independently of Province (and rendered in that order —
// District before Province — which never made sense for a field that's
// supposed to depend on it). Now uses the same canonical province/district
// data as the onboarding flow (CUS-05/06), with District cascading off
// whichever Province is currently selected.
export default function AddressFormModal({ address, onClose, onSave }) {
  const initialProvince = address?.province || provinces[0];
  const [form, setForm] = useState({
    receiverName: address?.receiverName || '',
    phoneNumber: address?.phoneNumber || '',
    street: address?.street || '',
    city: address?.city || '',
    province: initialProvince,
    district: address?.district || districtsForProvince(initialProvince)[0],
    postalCode: address?.postalCode || '',
    isDefault: address?.isDefault || false,
  });

  const districtOptions = districtsForProvince(form.province);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: type === 'checkbox' ? checked : value };
      // A new province invalidates whatever district was picked before —
      // fall back to that province's first district rather than silently
      // keeping a district that belongs to the old one.
      if (name === 'province' && !districtsForProvince(value).includes(prev.district)) {
        next.district = districtsForProvince(value)[0];
      }
      return next;
    });
  };

  const isValid =
    form.receiverName.trim() &&
    form.phoneNumber.trim() &&
    form.street.trim() &&
    form.city.trim() &&
    form.postalCode.trim();

  const handleSubmit = () => {
    if (!isValid) return;
    onSave({
      ...address,
      ...form,
      addressId: address?.addressId || `addr-${Date.now()}`,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700"><MapPin size={18} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">{address ? 'Edit Address' : 'Add New Address'}</h3>
            <p className="text-xs text-slate-400">Used for delivery at checkout.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-3 overflow-y-auto text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Receiver Name</label>
              <input name="receiverName" value={form.receiverName} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Phone Number</label>
              <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Street Address</label>
            <input name="street" value={form.street} onChange={handleChange} placeholder="House no, street, apartment..." className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">City</label>
              <input name="city" value={form.city} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Postal Code</label>
              <input name="postalCode" value={form.postalCode} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Province</label>
              <select name="province" value={form.province} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200">
                {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">District</label>
              <select name="district" value={form.district} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200">
                {districtOptions.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input type="checkbox" name="isDefault" checked={form.isDefault} onChange={handleChange} className="w-4 h-4 accent-emerald-600 rounded cursor-pointer" />
            <span className="font-semibold text-slate-600">Set as default delivery address</span>
          </label>
        </div>

        <div className="p-4 flex justify-end gap-2 bg-slate-50 border-t border-slate-100">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={!isValid}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-[#00875A] hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Save Address
          </button>
        </div>
      </div>
    </div>
  );
}