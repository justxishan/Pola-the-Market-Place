import React, { useState } from 'react';
import { X, XCircle } from 'lucide-react';

// New in Batch 1 (Frontend Wiring Plan) — rejecting an order calls the
// backend's PATCH /farmers/orders/:id/reject, which requires a `reason` in
// the body (orderValidator.js). The old UI just fired `onUpdateStatus(id,
// 'Cancelled')` with no reason, which the real endpoint would 400 on — this
// modal collects the reason first, following the same confirm-before-destroy
// convention as ProductDeleteModal.jsx / FarmDeleteModal.jsx elsewhere in
// the farmer portal.
export default function OrderRejectModal({ order, onCancel, onConfirm }) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!reason.trim()) return;
    setSubmitting(true);
    await onConfirm(reason.trim());
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-center justify-between border-b border-slate-200">
          <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
            <XCircle size={18} className="text-rose-600" /> Reject Order #{order.id}
          </h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-500">
            The customer will be notified of the rejection. A reason is required.
          </p>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Out of stock, unable to fulfill this quantity..."
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
          />
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs transition"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!reason.trim() || submitting}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition"
          >
            {submitting ? 'Rejecting…' : 'Confirm Reject'}
          </button>
        </div>
      </div>
    </div>
  );
}
