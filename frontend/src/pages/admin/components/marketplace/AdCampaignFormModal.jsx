import React, { useState } from 'react';
import { X, Megaphone } from 'lucide-react';

export default function AdCampaignFormModal({ ad, onClose, onSave }) {
  const [form, setForm] = useState({
    title: ad?.title || '', placement: ad?.placement || 'Homepage Banner',
    startDate: ad?.startDate || '', endDate: ad?.endDate || '',
  });
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-orange-100 text-orange-700"><Megaphone size={18} /></div>
          <div className="flex-1"><h3 className="font-bold text-slate-800 text-sm">{ad ? 'Edit Campaign' : 'Add Campaign'}</h3></div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-3 text-xs">
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Title</label>
            <input name="title" value={form.title} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-200" />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Placement</label>
            <select name="placement" value={form.placement} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 font-bold">
              <option>Homepage Banner</option>
              <option>Category Page</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Start Date</label>
              <input name="startDate" type="date" value={form.startDate} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">End Date</label>
              <input name="endDate" type="date" value={form.endDate} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
          </div>
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">Cancel</button>
          <button
            onClick={() => onSave({ ...ad, ...form, id: ad?.id || `ad-${Date.now()}`, status: ad?.status || 'Scheduled' })}
            disabled={!form.title.trim()}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-[#1A1A2E] hover:bg-slate-800 disabled:opacity-40"
          >
            Save Campaign
          </button>
        </div>
      </div>
    </div>
  );
}