import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function RefundDecisionModal({ refund, decision, onClose, onConfirm }) {
  const [note, setNote] = useState('');
  if (!refund) return null;
  const isDeny = decision === 'deny';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className={`p-2 rounded-xl ${isDeny ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}><AlertTriangle size={18} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">{isDeny ? 'Deny Refund?' : 'Approve Refund?'}</h3>
            <p className="text-xs text-slate-500 mt-1">{refund.id} for {refund.customer}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        {isDeny && (
          <div className="p-4">
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Reason for denial</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-200 resize-none" />
          </div>
        )}
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">Cancel</button>
          <button
            onClick={() => onConfirm(refund, note)}
            disabled={isDeny && !note.trim()}
            className={`px-4 py-2 text-xs font-bold text-white rounded-xl transition disabled:opacity-40 ${isDeny ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
          >
            {isDeny ? 'Confirm Denial' : 'Confirm Approval'}
          </button>
        </div>
      </div>
    </div>
  );
}