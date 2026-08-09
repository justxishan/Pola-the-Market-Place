import React from 'react';
import { X, User, Phone, MapPin, Package, StickyNote, CheckCircle2, XCircle, Truck, PackageCheck } from 'lucide-react';
import DeliveryStatusStepper from './DeliveryStatusStepper';

const STATUS_DOT = {
  Assigned: 'bg-slate-500',
  Accepted: 'bg-blue-500',
  'Picked Up': 'bg-indigo-500',
  'In Transit': 'bg-amber-500',
  Delivered: 'bg-emerald-500',
  Rejected: 'bg-rose-500',
};

export default function DeliveryDetailsDrawer({ delivery, onClose, onAccept, onReject, onMarkPickedUp, onConfirmDelivery }) {
  if (!delivery) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">

        <div className="bg-[#0B1B33] text-white p-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold">{delivery.orderId}</h3>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black text-white uppercase ${STATUS_DOT[delivery.deliveryStatus]}`}>
              {delivery.deliveryStatus}
            </span>
            <p className="text-xs text-slate-300/80 mt-0.5">Delivery ID: {delivery.deliveryId}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs">

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <DeliveryStatusStepper status={delivery.deliveryStatus} />
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
              <User size={16} className="text-slate-600" /> Customer
            </h4>
            <div className="grid grid-cols-2 gap-3 text-slate-600">
              <Field label="Name" value={delivery.customerName} icon={User} />
              <Field label="Phone" value={delivery.customerPhone} icon={Phone} />
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
              <MapPin size={16} className="text-slate-600" /> Route
            </h4>
            <div className="space-y-2 text-slate-600">
              <Field label="Pickup" value={delivery.pickupLocation} icon={MapPin} />
              <Field label="Drop-off" value={delivery.dropoffAddress} icon={MapPin} />
              <Field label="Distance" value={delivery.distance} />
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
              <Package size={16} className="text-slate-600" /> Package
            </h4>
            <div className="grid grid-cols-2 gap-3 text-slate-600">
              <Field label="Items" value={delivery.itemsSummary} />
              <Field label="COD Amount" value={`LKR ${delivery.codAmount.toLocaleString()}`} />
            </div>
            {delivery.notes && (
              <p className="flex items-start gap-1.5 text-slate-600 pt-1">
                <StickyNote size={12} className="text-slate-400 mt-0.5 shrink-0" /> {delivery.notes}
              </p>
            )}
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 flex-wrap">
          {delivery.deliveryStatus === 'Assigned' && (
            <>
              <button onClick={() => onReject(delivery)} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5">
                <XCircle size={14} /> Reject
              </button>
              <button onClick={() => onAccept(delivery)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Accept
              </button>
            </>
          )}
          {delivery.deliveryStatus === 'Accepted' && (
            <button onClick={() => onMarkPickedUp(delivery)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5">
              <Truck size={14} /> Mark Picked Up
            </button>
          )}
          {(delivery.deliveryStatus === 'Picked Up' || delivery.deliveryStatus === 'In Transit') && (
            <button onClick={() => onConfirmDelivery(delivery)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5">
              <PackageCheck size={14} /> Confirm Delivery
            </button>
          )}
          <button onClick={onClose} className="px-5 py-2 bg-slate-800 text-white font-bold rounded-xl text-xs">
            Close
          </button>
        </div>

      </div>
    </div>
  );
}

function Field({ label, value, icon: Icon }) {
  return (
    <div>
      <span className="text-[10px] text-slate-400 font-bold uppercase block">{label}</span>
      <span className="font-bold text-slate-800 flex items-center gap-1">
        {Icon && <Icon size={12} className="text-slate-500" />} {value}
      </span>
    </div>
  );
}