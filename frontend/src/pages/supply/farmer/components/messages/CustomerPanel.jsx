import React from 'react';
import { ShieldCheck } from 'lucide-react';

// Batch 5 (Frontend Wiring Plan) — the conversation endpoint only populates
// the customer's name (Conversation.customerId -> Customer.userId ->
// firstName/lastName). There's no avatar, email, phone, address, district,
// totalSpent, totalOrders, or loyaltyLevel on that response, so this panel
// is trimmed to what's actually there instead of fabricating CRM stats.
// Priority is kept as a client-only control (see useChatLogic.js's
// setPriority) since Conversation has no priority field either.
export default function CustomerPanel({ customer, productName, orderId, priority, setPriority }) {
  if (!customer) return null;

  return (
    <div className="lg:col-span-3 bg-slate-50/50 p-5 space-y-5 overflow-y-auto text-xs border-t lg:border-t-0 border-slate-200/80">
      {/* Priority Selector — client-only, not saved to the server */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-2">
        <label className="font-extrabold text-slate-800 text-xs block">Thread Priority</label>
        <div className="flex gap-1.5">
          {['High', 'Normal', 'Low'].map((p) => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={`flex-1 py-1.5 rounded-xl font-bold text-[11px] transition ${
                priority === p
                  ? p === 'High'
                    ? 'bg-rose-600 text-white'
                    : p === 'Normal'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-400">Not saved — resets on refresh.</p>
      </div>

      {/* Buyer Info */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-3">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <div className="w-12 h-12 rounded-full bg-[#00875A] text-white flex items-center justify-center font-bold border-2 border-emerald-500">
            {customer.initials}
          </div>
          <div>
            <h4 className="font-extrabold text-slate-800 text-sm leading-tight">{customer.name}</h4>
            <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 mt-0.5">
              <ShieldCheck size={12} /> Verified Direct Buyer
            </span>
          </div>
        </div>

        <div className="space-y-2 text-slate-600">
          {productName && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">Product</span>
              <span className="font-bold text-slate-800 text-right">{productName}</span>
            </div>
          )}
          {orderId && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">Order</span>
              <span className="font-bold text-emerald-800 font-mono">#{String(orderId).slice(-6)}</span>
            </div>
          )}
          {!productName && !orderId && (
            <p className="text-slate-400 text-[11px]">This conversation isn't tied to a specific product or order.</p>
          )}
        </div>
      </div>
    </div>
  );
}
