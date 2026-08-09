import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

const REASONS = [
  'Changed my mind',
  'Found a better price elsewhere',
  'Ordered by mistake',
  'Delivery is taking too long',
  'Other',
];

export default function CancelOrderModal({ order, onClose, onConfirm }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState('');

  const handleConfirm = () => {
    onConfirm(reason === 'Other' && note.trim() ? note.trim() : reason);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-rose-100 text-rose-600"><AlertTriangle size={18} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">Cancel Order {order?.id}</h3>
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
        </div>

        <div className="p-4 flex justify-end gap-2 bg-slate-50 border-t border-slate-100">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">
            Keep Order
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-rose-600 hover:bg-rose-700"
          >
            Confirm Cancellation
          </button>
        </div>
      </div>
    </div>
  );
}
