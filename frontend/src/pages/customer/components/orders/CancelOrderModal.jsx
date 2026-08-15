import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

const REASONS = [
  'Changed my mind',
  'Found a better price elsewhere',
  'Ordered by mistake',
  'Delivery is taking too long',
  'Other',
];

// onConfirm is now expected to be async (it hits PATCH /orders/:id/cancel
// via CartContext.cancelOrder) and to close the modal itself on success —
// this component just awaits it and, if it throws, surfaces the error
// (e.g. "Order can no longer be cancelled — it is already being prepared")
// instead of closing.
export default function CancelOrderModal({ order, onClose, onConfirm }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    setSubmitting(true);
    setError('');
    try {
      await onConfirm(reason === 'Other' && note.trim() ? note.trim() : reason);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel this order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-rose-100 text-rose-600"><AlertTriangle size={18} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">Cancel Order {order?.displayCode}</h3>
            <p className="text-xs text-slate-400">This can't be undone once confirmed.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-3 text-xs">
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Reason for cancelling</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
            >
              {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {reason === 'Other' && (
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Tell us more</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="What happened?"
                className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          )}

          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 flex justify-end gap-2 bg-slate-50 border-t border-slate-100">
          <button
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition disabled:opacity-50"
          >
            Keep Order
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
          >
            {submitting ? 'Cancelling…' : 'Confirm Cancellation'}
          </button>
        </div>
      </div>
    </div>
  );
}
