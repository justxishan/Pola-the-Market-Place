import React, { useState } from 'react';
import { PackageCheck, X } from 'lucide-react';

export default function ConfirmDeliveryModal({ delivery, onClose, onConfirm }) {
  const [receivedBy, setReceivedBy] = useState('');
  if (!delivery) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
            <PackageCheck size={18} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">Confirm Delivery</h3>
            <p className="text-xs text-slate-500 mt-1">
              Mark order {delivery.orderId} as delivered to {delivery.customerName}.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase block">Received By (optional)</label>
          <input
            type="text"
            value={receivedBy}
            onChange={(e) => setReceivedBy(e.target.value)}
            placeholder="e.g. Nadeesha Silva"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">
            Cancel
          </button>
          <button
            onClick={() => onConfirm(delivery, receivedBy)}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-emerald-600 hover:bg-emerald-700"
          >
            Confirm Delivered
          </button>
        </div>
      </div>
    </div>
  );
}