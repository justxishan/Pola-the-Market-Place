// src/components/farm/FarmDeleteModal.jsx
import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const FarmDeleteModal = ({ farmId, farms, onClose, onDelete }) => {
  if (!farmId) return null;

  const farm = farms.find((f) => f.id === farmId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-center gap-3 text-rose-400">
          <div className="p-3 bg-rose-500/10 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-100 text-base">Delete Farm Listing</h3>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Are you sure you want to delete <strong className="text-slate-100">{farm?.name}</strong>? This action will remove its profile catalog and delivery zones.
        </p>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={() => onDelete(farmId)}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
};