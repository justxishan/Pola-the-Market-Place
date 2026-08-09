import React from 'react';
import { X, RefreshCcw, Calendar, FileText } from 'lucide-react';
import { formatLKR } from '../../../../data/adminMockData';

export default function RefundDetailDrawer({ refund, onClose, onApprove, onDeny }) {
  if (!refund) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">
        <div className="bg-[#1A1A2E] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-red-600"><RefreshCcw size={18} /></span>
            <div>
              <h3 className="text-lg font-extrabold font-mono">{refund.id}</h3>
              <p className="text-xs text-slate-300/80">{formatLKR(refund.amount)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition"><X size={20} /></button>
        </div>
        <div className="flex-1 p-6 overflow-y-auto space-y-3 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <Field label="Order" value={refund.orderId} />
            <Field label="Customer" value={refund.customer} />
            <Field label="Reason" value={refund.reason} icon={FileText} />
            <Field label="Requested" value={refund.requestedDate} icon={Calendar} />
          </div>
        </div>
        {refund.status === 'Pending' && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between gap-2">
            <button onClick={() => onDeny(refund)} className="px-5 py-2 font-bold rounded-xl text-xs bg-rose-600 hover:bg-rose-700 text-white">Deny</button>
            <button onClick={() => onApprove(refund)} className="px-5 py-2 font-bold rounded-xl text-xs bg-emerald-600 hover:bg-emerald-700 text-white">Approve Refund</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, icon: Icon }) {
  return (
    <div>
      <span className="text-[10px] text-slate-400 font-bold uppercase block">{label}</span>
      <span className="font-bold text-slate-800 flex items-center gap-1">{Icon && <Icon size={12} className="text-slate-500" />} {value}</span>
    </div>
  );
}