import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';

export function CreateCampaignModal({ isOpen, onClose, defaultType = 'coupon' }) {
  const [campaignType, setCampaignType] = useState(defaultType);
  const [title, setTitle] = useState('');
  const [discountValue, setDiscountValue] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#002E23] text-white p-5 flex justify-between items-center">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Plus size={18} className="text-emerald-400" /> Create Marketing Campaign
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition text-slate-300 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onClose(); }} className="p-6 space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Campaign Type</label>
            <select 
              value={campaignType} 
              onChange={(e) => setCampaignType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="coupon">Discount Coupon</option>
              <option value="flash">Flash Sale Event</option>
              <option value="bundle">Product Bundle Offer</option>
              <option value="seasonal">Seasonal Festival Campaign</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Campaign Title / Name</label>
            <input 
              type="text" 
              required
              placeholder="e.g. Dambulla Harvest Special Discount" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Discount Value / Amount</label>
            <input 
              type="text" 
              required
              placeholder="e.g. 10% OFF or LKR 500" 
              value={discountValue} 
              onChange={(e) => setDiscountValue(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition"
            >
              Create Campaign
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateCampaignModal;