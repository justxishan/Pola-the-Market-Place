import React from 'react';
import { AlertTriangle } from 'lucide-react';

// Phase 2 / Step 2.2 (Product delete). Same confirm-before-destroy pattern
// as FarmDeleteModal.jsx, but in the light theme the Products Catalog page
// uses (FarmDeleteModal is dark-themed, matching Farm Management's palette).
export default function ProductDeleteModal({ product, onClose, onConfirm }) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-center gap-3 text-rose-600">
          <div className="p-3 bg-rose-50 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">Delete Crop Listing</h3>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Are you sure you want to delete <strong className="text-slate-800">{product.name}</strong>?
          If this crop has past orders against it, it will be deactivated and hidden from buyers
          instead of being permanently removed, so order history stays intact.
        </p>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(product.id)}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
}
