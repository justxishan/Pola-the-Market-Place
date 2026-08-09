import React, { useState } from 'react';
import { X, Tags } from 'lucide-react';

export default function CategoryFormModal({ category, onClose, onSave }) {
  const [form, setForm] = useState({ name: category?.name || '', description: category?.description || '' });
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-blue-100 text-blue-700"><Tags size={18} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">{category ? 'Edit Category' : 'Add Category'}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Name</label>
            <input name="name" value={form.name} onChange={handleChange} className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={2} className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
          </div>
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">Cancel</button>
          <button
            onClick={() => onSave({ ...category, ...form, id: category?.id || `c-${Date.now()}`, productCount: category?.productCount || 0 })}
            disabled={!form.name.trim()}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-[#1A1A2E] hover:bg-slate-800 disabled:opacity-40"
          >
            Save Category
          </button>
        </div>
      </div>
    </div>
  );
}