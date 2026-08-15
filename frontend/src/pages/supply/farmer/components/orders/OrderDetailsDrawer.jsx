import React, { useState } from 'react';
import { X, MapPin, User, Phone, Printer, CheckCircle2, Truck } from 'lucide-react';

// Rewritten in Batch 1 (Frontend Wiring Plan) against the real Order shape.
// Removed vs. the mock version:
//  - "Internal Farmer Notes" — Order has no notes field on the backend;
//    keeping a textarea that silently didn't save anywhere was worse than
//    cutting it. Add it back once/if the backend grows that field.
//  - "Delivery & Driver" tab — driver/vehicle/partner assignment isn't part
//    of the farmer backend batches; showing fabricated driver info was
//    actively misleading.
//  - "Returns & Refunds" tab — drove `onUpdateStatus` into statuses
//    ('Refunded', 'Returned') the backend's transition guard doesn't
//    recognize; there's no refund workflow yet, so this was pure UI theater.
// The progress tab now reflects the six real statuses and marks "Current"
// vs "Completed" from `order.status` instead of fabricated per-stage
// timestamps the backend doesn't track.

const STAGE_ORDER = ['Placed', 'Confirmed', 'Preparing', 'OutForDelivery', 'Delivered'];

const STAGE_LABELS = {
  Placed: 'Order Placed',
  Confirmed: 'Confirmed',
  Preparing: 'Preparing',
  OutForDelivery: 'Out for Delivery',
  Delivered: 'Delivered',
};

export default function OrderDetailsDrawer({ order, onClose, onUpdateStatus, onRequestReject }) {
  const [activeSubTab, setActiveSubTab] = useState('details'); // 'details' | 'progress'

  if (!order) return null;

  const isCancelled = order.status === 'Cancelled';
  const currentStageIndex = STAGE_ORDER.indexOf(order.status);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col justify-between overflow-hidden border-l border-slate-200">

        {/* Header */}
        <div className="bg-[#002E23] text-white p-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-extrabold tracking-wide">Order #{order.id}</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950 uppercase">
                {order.status}
              </span>
            </div>
            <p className="text-xs text-emerald-300/80 mt-0.5">Placed on {order.orderDate}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition">
            <X size={20} />
          </button>
        </div>

        {/* Drawer Nav Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-5 text-xs font-bold text-slate-600">
          <button
            onClick={() => setActiveSubTab('details')}
            className={`py-3 px-4 border-b-2 transition ${activeSubTab === 'details' ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent'}`}
          >
            Order Breakdown
          </button>
          <button
            onClick={() => setActiveSubTab('progress')}
            className={`py-3 px-4 border-b-2 transition ${activeSubTab === 'progress' ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent'}`}
          >
            Progress
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs">
          {activeSubTab === 'details' && (
            <>
              {/* Customer Info Card */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5 text-sm">
                  <User size={16} className="text-emerald-700" /> Customer Information
                </h4>
                <div className="grid grid-cols-2 gap-2 pt-1 text-slate-600">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Full Name</span>
                    <span className="font-bold text-slate-800">{order.customerName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Phone Contact</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <Phone size={12} /> {order.customerPhone || 'Not on file'}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-200/60">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Delivery Address</span>
                    <span className="font-bold text-slate-800 flex items-start gap-1 mt-0.5">
                      <MapPin size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      {order.deliveryAddress || 'Not on file'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-slate-800 text-sm">Ordered Produce List</h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="p-3.5 flex justify-between items-center bg-white">
                      <div>
                        <span className="font-bold text-slate-800 text-sm block">{item.name}</span>
                        <span className="text-slate-400 font-semibold">{item.qty} @ LKR {item.unitPrice} / unit</span>
                      </div>
                      <span className="font-black text-slate-900 text-sm">
                        LKR {(item.qty * item.unitPrice).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Calculation Breakup */}
              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 space-y-2 text-slate-700 font-medium">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900">LKR {order.subtotal?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-800">
                  <span>Discount</span>
                  <span className="font-bold">- LKR {order.discount?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-bold text-slate-900">LKR {order.deliveryFee?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes</span>
                  <span className="font-bold text-slate-900">LKR {order.taxes?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-emerald-950 pt-2 border-t border-emerald-200">
                  <span>Grand Total</span>
                  <span>LKR {order.totalAmount?.toLocaleString()}</span>
                </div>
              </div>
            </>
          )}

          {activeSubTab === 'progress' && (
            <div className="space-y-4">
              <h4 className="font-extrabold text-slate-800 text-sm">Order Lifecycle</h4>
              {isCancelled ? (
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 text-rose-800 font-bold text-xs">
                  This order was cancelled.
                </div>
              ) : (
                <div className="relative pl-6 border-l-2 border-slate-200 space-y-6 my-2">
                  {STAGE_ORDER.map((stage) => {
                    const reached = STAGE_ORDER.indexOf(stage) <= currentStageIndex;
                    return (
                      <div key={stage} className="relative flex items-start justify-between">
                        <span className={`absolute -left-[31px] top-0.5 p-1 rounded-full ring-4 ring-white ${reached ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                          <CheckCircle2 size={12} />
                        </span>
                        <span className="font-bold text-slate-800 text-xs block">{STAGE_LABELS[stage]}</span>
                        {reached && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            {stage === order.status ? 'Current' : 'Completed'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl flex items-center gap-1.5 text-xs transition"
          >
            <Printer size={14} /> Print Invoice
          </button>

          <div className="flex gap-2">
            {order.status === 'Placed' && (
              <>
                <button
                  onClick={() => onUpdateStatus(order.id, 'Confirmed')}
                  className="px-5 py-2 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs transition shadow-sm"
                >
                  Confirm Order
                </button>
                <button
                  onClick={() => onRequestReject(order.id)}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-sm"
                >
                  Reject
                </button>
              </>
            )}
            {order.status === 'Confirmed' && (
              <>
                <button
                  onClick={() => onUpdateStatus(order.id, 'Preparing')}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition shadow-sm"
                >
                  Start Preparing
                </button>
                <button
                  onClick={() => onRequestReject(order.id)}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-sm"
                >
                  Reject
                </button>
              </>
            )}
            {order.status === 'Preparing' && (
              <button
                onClick={() => onUpdateStatus(order.id, 'OutForDelivery')}
                className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs transition shadow-sm flex items-center gap-1.5"
              >
                <Truck size={14} /> Dispatch
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
