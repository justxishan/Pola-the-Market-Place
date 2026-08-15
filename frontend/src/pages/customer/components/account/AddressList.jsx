import React from 'react';
import { MapPin, Plus, Pencil, Trash2, Star, Phone } from 'lucide-react';

export default function AddressList({ addresses, loading = false, onAdd, onEdit, onDelete, onSetDefault }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-800">Saved Addresses</h3>
          <p className="text-xs text-slate-500">Manage delivery addresses used at checkout.</p>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-[#00875A] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition"
        >
          <Plus size={14} /> Add New Address
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center text-center py-16 gap-2 text-slate-400">
          <p className="text-sm font-medium">Loading your addresses…</p>
        </div>
      ) : addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 gap-2 text-slate-400">
          <MapPin size={32} />
          <p className="text-sm font-medium">No saved addresses yet</p>
          <p className="text-xs">Add an address to speed up checkout.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.addressId}
              className={`relative rounded-2xl border p-4 space-y-2 transition ${
                addr.isDefault ? 'border-emerald-400 bg-emerald-50/60' : 'border-slate-200 bg-slate-50'
              }`}
            >
              {addr.isDefault && (
                <span className="absolute top-3 right-3 flex items-center gap-1 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <Star size={9} className="fill-white" /> Default
                </span>
              )}
              <p className="text-sm font-bold text-slate-800 pr-16">{addr.receiverName}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Phone size={11} /> {addr.phoneNumber}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {addr.street}, {addr.city}, {addr.district}, {addr.province} {addr.postalCode}
              </p>
              <div className="flex items-center gap-2 pt-2">
                {!addr.isDefault && (
                  <button
                    onClick={() => onSetDefault(addr.addressId)}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
                  >
                    Set as Default
                  </button>
                )}
                <span className="flex-1" />
                <button
                  onClick={() => onEdit(addr)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-emerald-700 transition"
                  aria-label="Edit address"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => onDelete(addr.addressId)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-rose-600 transition"
                  aria-label="Delete address"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
