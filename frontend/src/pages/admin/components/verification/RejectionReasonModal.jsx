
import React, { useState } from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';

// Admin Portal Batch 5 — onConfirm now triggers a real PATCH
// /api/admin/farmers/:id/reject call (via FarmerVerification.jsx), so this
// needs a `loading` prop to disable the form while that's in flight — the
// mock version could resolve instantly with local state, this can't.
export default function RejectionReasonModal({ farmer, loading, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  if (!farmer) return null;

  const farmerName = farmer.userId ? `${farmer.userId.firstName} ${farmer.userId.lastName}`.trim() : (farmer.farmerName || 'This farmer');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-rose-100 text-rose-700">
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">Reject Verification?</h3>
            <p className="text-xs text-slate-500 mt-1">
              {farmerName} will be notified their farm registration was rejected.
            </p>
          </div>
          <button onClick={onClose} disabled={loading} className="text-slate-400 hover:text-slate-600 disabled:opacity-40">
            <X size={18} />
          </button>
        </div>
        <div className="p-4">
          <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Reason for rejection</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            disabled={loading}
            maxLength={300}
            placeholder="e.g. Farm registration certificate is illegible"
            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-200 resize-none disabled:bg-slate-50"
          />
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} disabled={loading} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition disabled:opacity-40">
            Cancel
          </button>
          <button
            onClick={() => onConfirm(farmer, reason)}
            disabled={!reason.trim() || loading}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {loading && <Loader2 size={12} className="animate-spin" />}
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
}
