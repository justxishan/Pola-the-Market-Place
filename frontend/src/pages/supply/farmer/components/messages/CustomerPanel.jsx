import React from 'react';
import { MapPin, Phone, Mail, Award, ShoppingBag, CreditCard, ShieldCheck } from 'lucide-react';

export default function CustomerPanel({ customer, orderRef, priority, setPriority }) {
  if (!customer) return null;

  return (
    <div className="lg:col-span-3 bg-slate-50/50 p-5 space-y-5 overflow-y-auto text-xs border-t lg:border-t-0 border-slate-200/80">
      {/* Priority Selector */}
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
      </div>

      {/* Buyer Quick CRM Info */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-3">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <img
            src={customer.avatar}
            alt={customer.name}
            className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500"
          />
          <div>
            <h4 className="font-extrabold text-slate-800 text-sm leading-tight">{customer.name}</h4>
            <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 mt-0.5">
              <ShieldCheck size={12} /> Verified Direct Buyer
            </span>
          </div>
        </div>

        <div className="space-y-2 text-slate-600">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">District</span>
            <span className="font-bold text-slate-800">{customer.district}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">Active Order</span>
            <span className="font-bold text-emerald-800 font-mono">{orderRef}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">Lifetime Spend</span>
            <span className="font-black text-slate-900">LKR {customer.totalSpent.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">Total Orders</span>
            <span className="font-bold text-slate-800">{customer.totalOrders} Completed</span>
          </div>
        </div>
      </div>

      {/* Contact Details */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-2">
        <h5 className="font-bold text-slate-800 uppercase text-[10px] tracking-wider">Contact Info</h5>
        <div className="space-y-1.5 text-slate-700 font-medium">
          <p className="flex items-center gap-2">
            <Phone size={13} className="text-slate-400" /> {customer.phone}
          </p>
          <p className="flex items-center gap-2">
            <Mail size={13} className="text-slate-400" /> {customer.email}
          </p>
          <p className="flex items-start gap-2">
            <MapPin size={13} className="text-emerald-600 shrink-0 mt-0.5" /> {customer.address}
          </p>
        </div>
      </div>
    </div>
  );
}