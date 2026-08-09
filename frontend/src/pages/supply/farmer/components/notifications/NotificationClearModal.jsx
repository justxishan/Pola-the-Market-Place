import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function NotificationClearModal({
  showClearModal,
  setShowClearModal,
  handleClearAllConfirm
}) {
  if (!showClearModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-2xl animate-in zoom-in-95 duration-150">
        <div className="flex items-center gap-3 text-rose-600">
          <div className="p-2.5 bg-rose-50 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base">Clear All Notifications?</h3>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed font-medium">
          Are you sure you want to delete all active notifications in your center? This action cannot be undone.
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={() => setShowClearModal(false)}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
          >
            Cancel
          </button>
          <button
            onClick={handleClearAllConfirm}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-md shadow-rose-600/20"
          >
            Confirm Clear
          </button>
        </div>
      </div>
    </div>
  );
}