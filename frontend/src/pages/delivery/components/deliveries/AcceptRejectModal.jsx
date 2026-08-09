import React from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';

export default function AcceptRejectModal({ delivery, decision, onClose, onConfirm }) {
  if (!delivery || !decision) return null;
  const isAccept = decision === 'accept';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className={`p-2 rounded-xl ${isAccept ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
            {isAccept ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">
              {isAccept ? 'Accept Delivery?' : 'Reject Delivery?'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isAccept
                ? `You'll be responsible for picking up and delivering order ${delivery.orderId}.`
                : `Order ${delivery.orderId} will be sent back to the dispatch queue for reassignment.`}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">
            Cancel
          </button>
          <button
            onClick={() => onConfirm(delivery, decision)}
            className={`px-4 py-2 text-xs font-bold text-white rounded-xl transition ${
              isAccept ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {isAccept ? 'Accept' : 'Reject'}
          </button>
        </div>
      </div>
    </div>
  );
}