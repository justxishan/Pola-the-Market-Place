import React, { useState } from 'react';
import { X, Percent } from 'lucide-react';
import { adminProducts } from '../../../../data/adminMockData';

export default function PromotionFormModal({ promotion, onClose, onSave }) {
  const [form, setForm] = useState({
    title: promotion?.title || '', discountType: promotion?.discountType || 'Percentage',
    discountValue: promotion?.discountValue || '', startDate: promotion?.startDate || '', endDate: promotion?.endDate || '',
  });
  const [selectedProducts, setSelectedProducts] = useState([]);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const toggleProduct = (id) => setSelectedProducts(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-purple-100 text-purple-700"><Percent size={18} /></div>
          <div className="flex-1"><h3 className="font-bold text-slate-800 text-sm">{promotion ? 'Edit Promotion' : 'Add Promotion'}</h3></div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-3 overflow-y-auto flex-1 text-xs">
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Title</label>
            <input name="title" value={form.title} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-200" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Discount Type</label>
              <select name="discountType" value={form.discountType} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200 font-bold">
                <option value="Percentage">Percentage</option>
                <option value="Fixed">Fixed (LKR)</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Value</label>
              <input name="discountValue" type="number" value={form.discountValue} onChange={handleChange} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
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
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Linked Products</label>
            <div className="space-y-1 max-h-32 overflow-y-auto border border-slate-200 rounded-xl p-2">
              {adminProducts.map((p) => (
                <label key={p.id} className="flex items-center gap-2 p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer">
                  <input type="checkbox" checked={selectedProducts.includes(p.id)} onChange={() => toggleProduct(p.id)} className="accent-[#1A1A2E]" />
                  <span className="font-bold text-slate-700">{p.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">Cancel</button>
          <button
            onClick={() => onSave({ ...promotion, ...form, id: promotion?.id || `promo-${Date.now()}`, status: promotion?.status || 'Scheduled', linkedProducts: selectedProducts.length || promotion?.linkedProducts || 0 })}
            disabled={!form.title.trim()}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-[#1A1A2E] hover:bg-slate-800 disabled:opacity-40"
          >
            Save Promotion
          </button>
        </div>
      </div>
    </div>
  );
}