import React, { useState, useEffect } from 'react';
import { X, Sprout } from 'lucide-react';

export default function ProductFormModal({ initialData, onClose, onSave }) {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Vegetables',
    pricePerKg: '',
    quantityKg: '',
    harvestDate: '',
    location: 'Dambulla',
    description: '',
    status: 'Available'
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id || '',
        name: initialData.name || '',
        category: initialData.category || 'Vegetables',
        pricePerKg: initialData.pricePerKg || '',
        quantityKg: initialData.quantityKg || '',
        harvestDate: initialData.harvestDate || '',
        location: initialData.location || 'Dambulla',
        description: initialData.description || '',
        status: initialData.status || 'Available'
      });
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = Number(formData.quantityKg);
    const status = qty === 0 ? 'Out of Stock' : qty < 200 ? 'Low Stock' : 'Available';

    onSave({
      ...formData,
      id: formData.id || Date.now().toString(),
      pricePerKg: Number(formData.pricePerKg),
      quantityKg: qty,
      status
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative border border-slate-100 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Sprout size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                {initialData ? 'Edit Crop Listing' : 'Add New Crop Listing'}
              </h3>
              <p className="text-[11px] text-slate-500">Fill in details to update wholesale listings.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Crop Name</label>
            <input
              type="text" required
              placeholder="e.g. Organic Red Onions"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-700"
              >
                {/* NOTE: these values must exactly match categoryName in the
                    seeded Category collection (see backend/seedCategories.js) —
                    ProductsCatalog.jsx looks up the categoryId by this exact string. */}
                <option value="Vegetables">Vegetables</option>
                <option value="Fruits">Fruits</option>
                <option value="Grains">Grains</option>
                <option value="Dairy">Dairy</option>
                <option value="Spices">Spices</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Wholesale Price (LKR / kg)</label>
              <input
                type="number" required min="1"
                placeholder="280"
                value={formData.pricePerKg}
                onChange={(e) => setFormData({ ...formData, pricePerKg: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Available Quantity (kg)</label>
              <input
                type="number" required min="0"
                placeholder="500"
                value={formData.quantityKg}
                onChange={(e) => setFormData({ ...formData, quantityKg: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Harvest Date</label>
              <input
                type="date" required
                value={formData.harvestDate}
                onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Farm Location</label>
            <input
              type="text" required
              placeholder="e.g. Polonnaruwa / Dambulla"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl transition shadow-sm"
            >
              {initialData ? 'Update Listing' : 'Publish Crop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
