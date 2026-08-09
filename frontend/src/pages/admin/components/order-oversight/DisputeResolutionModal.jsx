import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export default function DisputeResolutionModal({ dispute, onClose, onConfirm }) {
  const [resolution, setResolution] = useState('');
  if (!dispute) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700"><CheckCircle2 size={18} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">Resolve Dispute</h3>
            <p className="text-xs text-slate-500 mt-1">{dispute.id} between {dispute.customer} and {dispute.farmer}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="p-4">
          <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Resolution notes</label>
          <textarea value={resolution} onChange={(e) => setResolution(e.target.value)} rows={3} placeholder="e.g. Partial refund issued, farmer coached on listing accuracy" className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none" />
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">Cancel</button>
          <button
            onClick={() => onConfirm(dispute, resolution)}
            disabled={!resolution.trim()}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40"
          >
            Mark Resolved
          </button>
        </div>
      </div>
    </div>
  );
}