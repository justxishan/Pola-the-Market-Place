import React from 'react';
import { X, MessageSquareWarning } from 'lucide-react';

export default function DisputeThreadView({ dispute, onClose, onResolve }) {
  if (!dispute) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">
        <div className="bg-[#1A1A2E] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-red-600"><MessageSquareWarning size={18} /></span>
            <div>
              <h3 className="text-lg font-extrabold font-mono">{dispute.id}</h3>
              <p className="text-xs text-slate-300/80">{dispute.orderId}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition"><X size={20} /></button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto space-y-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Description</span>
            <p className="text-slate-700 font-medium">{dispute.description}</p>
          </div>

          <div className="space-y-2.5">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Conversation</span>
            {dispute.thread.map((m, i) => (
              <div key={i} className={`p-3 rounded-2xl max-w-[85%] ${m.role === 'Customer' ? 'bg-blue-50 border border-blue-100 mr-auto' : 'bg-emerald-50 border border-emerald-100 ml-auto'}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-800">{m.sender}</span>
                  <span className="text-[9px] text-slate-400 uppercase font-bold">{m.role}</span>
                </div>
                <p className="text-slate-700">{m.message}</p>
              </div>
            ))}
          </div>
        </div>

        {dispute.status === 'Open' && (
          <div className="p-4 bg-slate-50 border-t border-slate-200">
            <button onClick={() => onResolve(dispute)} className="w-full px-5 py-2 bg-[#1A1A2E] hover:bg-slate-800 text-white font-bold rounded-xl text-xs">
              Resolve Dispute
            </button>
          </div>
        )}
      </div>
    </div>
  );
}