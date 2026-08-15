import React, { useState, useEffect } from 'react';
import { X, Sprout, Upload, Trash2, ImageOff } from 'lucide-react';
import { uploadProductImages, deleteProductImage } from '../../../../../api/uploads';
import { resolveAssetUrl } from '../../../../../api/axios';

// Batch 3 (Frontend Wiring Plan) — File Uploads. Mirrors backend Batch 4.
//
// The image picker only works for products that already exist (the upload
// endpoint is POST /products/:id/images — no id, no endpoint to call), so
// per the plan's step 1 this is gated to edit-mode only for v1: a brand-new
// product must be saved first, then re-opened for editing, before images
// can be attached. That's a real UX gap, not hidden — see the notice shown
// in create mode below instead of silently doing nothing.
const ALLOWED_IMAGE_MIMETYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB — mirrors backend/middlewares/upload.js

export default function ProductFormModal({ initialData, onClose, onSave, onImagesUpdated }) {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Vegetables',
    pricePerKg: '',
    quantityKg: '',
    harvestDate: '',
    location: 'Dambulla',
    description: '',
    status: 'Available',
    // Batch 2 (frontend Inventory batch) / plan step 3. Left blank by
    // default so an untouched field sends `undefined` (dropped from the
    // JSON body) and the backend's own schema default (10) applies,
    // instead of the form silently forcing every new product to 10.
    lowStockThreshold: ''
  });

  // Batch 3. Local mirror of the product's images, seeded from
  // initialData and kept in sync as uploads/deletes succeed — this is the
  // one piece of form state that talks to the network immediately instead
  // of waiting for the form's own Save button, since there's no "pending"
  // representation of a file upload to stash in formData.
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState('');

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
        status: initialData.status || 'Available',
        lowStockThreshold: initialData.lowStockThreshold ?? ''
      });
      setImages(initialData.images || []);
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
      lowStockThreshold: formData.lowStockThreshold === '' ? undefined : Number(formData.lowStockThreshold),
      status
    });
  };

  // Client-side mirror of the backend's mimetype/size checks (Batch 4),
  // so a rejected file surfaces instantly instead of after a round trip —
  // the backend still enforces the same limits itself either way.
  const validateFiles = (files) => {
    for (const file of files) {
      if (!ALLOWED_IMAGE_MIMETYPES.includes(file.type)) {
        return `"${file.name}" is a ${file.type || 'unrecognized'} file — only JPEG, PNG, or WEBP images are allowed.`;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return `"${file.name}" is too large — images must be 5MB or smaller.`;
      }
    }
    return '';
  };

  const handleImagePick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // allow re-picking the same file after a failed attempt
    if (files.length === 0) return;

    const validationError = validateFiles(files);
    if (validationError) {
      setImageError(validationError);
      return;
    }

    setImageError('');
    setUploading(true);
    try {
      const updatedProduct = await uploadProductImages(formData.id, files);
      setImages(updatedProduct.images);
      onImagesUpdated?.(formData.id, updatedProduct.images);
    } catch (err) {
      setImageError(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imageUrl) => {
    setImageError('');
    try {
      const updatedProduct = await deleteProductImage(formData.id, imageUrl);
      setImages(updatedProduct.images);
      onImagesUpdated?.(formData.id, updatedProduct.images);
    } catch (err) {
      setImageError(err.response?.data?.message || 'Failed to remove image');
    }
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

          <div className="grid grid-cols-2 gap-3">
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
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Low Stock Alert (kg)</label>
              <input
                type="number" min="0"
                placeholder="10 (default)"
                value={formData.lowStockThreshold}
                onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-400 mt-1">You'll get an alert once stock drops to or below this.</p>
            </div>
          </div>

          {/* Batch 3 — Photos section. Gated to edit mode; see note at the
              top of this file for why brand-new products can't take images yet. */}
          <div className="pt-1">
            <label className="block font-semibold text-slate-700 mb-1">Crop Photos</label>
            {!initialData ? (
              <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
                Save this listing first, then reopen it to add photos.
              </p>
            ) : (
              <div className="space-y-2">
                {images.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {images.map((imageUrl) => (
                      <div key={imageUrl} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                        <img
                          src={resolveAssetUrl(imageUrl)}
                          alt="Crop"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteImage(imageUrl)}
                          className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white"
                          title="Remove photo"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 hover:border-emerald-400 rounded-xl p-3 text-slate-500 hover:text-emerald-700 cursor-pointer transition text-[11px] font-semibold">
                  <Upload size={14} />
                  {uploading ? 'Uploading…' : 'Add photos (JPEG, PNG, WEBP — up to 5MB each)'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    onChange={handleImagePick}
                    className="hidden"
                  />
                </label>

                {imageError && (
                  <p className="flex items-center gap-1.5 text-[11px] text-rose-600 font-medium">
                    <ImageOff size={12} /> {imageError}
                  </p>
                )}
              </div>
            )}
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
