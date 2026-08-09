import React from 'react';
import { X, Package, User, Sprout, Calendar } from 'lucide-react';
import { formatLKR } from '../../../../data/adminMockData';

export default function OrderOversightDetailsDrawer({ order, onClose }) {
  if (!order) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">
        <div className="bg-[#1A1A2E] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-red-600"><Package size={18} /></span>
            <div>
              <h3 className="text-lg font-extrabold font-mono">{order.id}</h3>
              <p className="text-xs text-slate-300/80">{formatLKR(order.amount)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition"><X size={20} /></button>
        </div>
        <div className="flex-1 p-6 overflow-y-auto space-y-3 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-2 gap-3">
            <Field label="Customer" value={order.customer} icon={User} />
            <Field label="Farmer" value={order.farmer} icon={Sprout} />
            <Field label="Date" value={order.date} icon={Calendar} />
            <Field label="Status" value={order.status} />
          </div>
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <button onClick={onClose} className="w-full px-5 py-2 bg-slate-800 text-white font-bold rounded-xl text-xs">Close</button>
        </div>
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