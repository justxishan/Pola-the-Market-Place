import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  User, 
  Phone, 
  CreditCard, 
  Truck, 
  FileText, 
  Printer, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ShieldCheck,
  Send,
  RotateCcw
} from 'lucide-react';

export default function OrderDetailsDrawer({ order, onClose, onUpdateStatus, onSaveNotes }) {
  const [internalNote, setInternalNote] = useState(order?.internalNotes || '');
  const [returnReason, setReturnReason] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('details'); // details, timeline, tracking, returns

  if (!order) return null;

  const timelineStages = [
    { key: 'Placed', label: 'Order Placed', time: order.timeline?.placed || order.orderDate },
    { key: 'Payment', label: 'Payment Confirmed', time: order.timeline?.paid || 'Auto-Verified' },
    { key: 'Accepted', label: 'Accepted', time: order.timeline?.accepted || 'Pending' },
    { key: 'Preparing', label: 'Preparing', time: order.timeline?.preparing || 'Pending' },
    { key: 'Packed', label: 'Packed', time: order.timeline?.packed || 'Pending' },
    { key: 'Ready for Pickup', label: 'Ready for Pickup', time: order.timeline?.ready || 'Pending' },
    { key: 'In Transit', label: 'In Transit', time: order.timeline?.transit || 'Pending' },
    { key: 'Delivered', label: 'Delivered', time: order.timeline?.delivered || 'Pending' },
    { key: 'Completed', label: 'Completed', time: order.timeline?.completed || 'Pending' },
  ];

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
            onClick={() => setActiveSubTab('timeline')}
            className={`py-3 px-4 border-b-2 transition ${activeSubTab === 'timeline' ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent'}`}
          >
            Progress Timeline
          </button>
          <button
            onClick={() => setActiveSubTab('tracking')}
            className={`py-3 px-4 border-b-2 transition ${activeSubTab === 'tracking' ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent'}`}
          >
            Delivery & Driver
          </button>
          <button
            onClick={() => setActiveSubTab('returns')}
            className={`py-3 px-4 border-b-2 transition ${activeSubTab === 'returns' ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent'}`}
          >
            Returns & Refunds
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
                      <Phone size={12} /> {order.customerPhone}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-200/60">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Delivery Address</span>
                    <span className="font-bold text-slate-800 flex items-start gap-1 mt-0.5">
                      <MapPin size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      {order.deliveryAddress}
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
                        <span className="text-slate-400 font-semibold">{item.qtyKg} kg @ LKR {item.pricePerKg} / kg</span>
                      </div>
                      <span className="font-black text-slate-900 text-sm">
                        LKR {(item.qtyKg * item.pricePerKg).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Calculation Breakup */}
              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 space-y-2 text-slate-700 font-medium">
                <div className="flex justify-between">
                  <span>Subtotal Lot Price</span>
                  <span className="font-bold text-slate-900">LKR {order.subtotal?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-800">
                  <span>Promotional Discount</span>
                  <span className="font-bold">- LKR {order.discount?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Logistics Delivery Fee</span>
                  <span className="font-bold text-slate-900">LKR {order.deliveryFee?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes & Service Charge</span>
                  <span className="font-bold text-slate-900">LKR {order.taxes?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-emerald-950 pt-2 border-t border-emerald-200">
                  <span>Grand Total</span>
                  <span>LKR {order.totalAmount?.toLocaleString()}</span>
                </div>
              </div>

              {/* Farmer Internal Notes Section */}
              <div className="space-y-2">
                <label className="font-bold text-slate-800 block">Internal Farmer Notes (Private)</label>
                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Add operational notes about harvest batch, packaging instructions..."
                    className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <button
                    onClick={() => onSaveNotes(order.id, internalNote)}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center shrink-0"
                  >
                    <Send size={14} />
                  </button>
                </div>
              </div>
            </>
          )}

          {activeSubTab === 'timeline' && (
            <div className="space-y-4">
              <h4 className="font-extrabold text-slate-800 text-sm">Interactive Order Lifecycle</h4>
              <div className="relative pl-6 border-l-2 border-slate-200 space-y-6 my-2">
                {timelineStages.map((stage, idx) => (
                  <div key={idx} className="relative flex items-start justify-between">
                    <span className={`absolute -left-[31px] top-0.5 p-1 rounded-full ring-4 ring-white ${
                      stage.time !== 'Pending' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'
                    }`}>
                      <CheckCircle2 size={12} />
                    </span>
                    <div>
                      <span className="font-bold text-slate-800 text-xs block">{stage.label}</span>
                      <span className="text-[10px] text-slate-400">{stage.time}</span>
                    </div>
                    {stage.time !== 'Pending' && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Completed
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'tracking' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Truck size={16} className="text-emerald-700" /> Assigned Delivery Partner
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px]">Logistics Provider</span>
                    <span className="font-extrabold text-slate-800">{order.assignedPartner || 'Pola Express Direct'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px]">Driver Name</span>
                    <span className="font-extrabold text-slate-800">{order.driverName || 'Kamal Bandara'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px]">Vehicle Number</span>
                    <span className="font-bold text-slate-800">{order.vehicleNo || 'WP - CBO 8842'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px]">Driver Contact</span>
                    <span className="font-bold text-emerald-800">+94 77 123 4567</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-2">
                <span className="font-bold text-slate-800 block text-xs">Proof of Delivery (POD)</span>
                <p className="text-slate-500 text-[11px]">OTP verification and photo dispatch sign-off recorded upon arrival.</p>
                <div className="p-3 bg-white rounded-xl border border-emerald-200 text-center text-slate-400 font-semibold text-[11px]">
                  [POD Signature & OTP Status Confirmed]
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'returns' && (
            <div className="space-y-4">
              <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 space-y-3">
                <h4 className="font-bold text-rose-900 text-xs flex items-center gap-1.5">
                  <RotateCcw size={16} /> Returns & Refund Request Manager
                </h4>
                <p className="text-rose-700 text-[11px]">
                  Manage soft cancellation, crop transit damage claims, or direct customer refund approvals.
                </p>

                <div className="space-y-2">
                  <label className="font-bold text-slate-700 block">Return Claim Details</label>
                  <textarea
                    rows={2}
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    placeholder="Describe reason for refund request or return status..."
                    className="w-full p-3 bg-white border border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => onUpdateStatus(order.id, 'Refunded')}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition"
                    >
                      Approve Refund
                    </button>
                    <button
                      onClick={() => onUpdateStatus(order.id, 'Returned')}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition"
                    >
                      Mark as Returned
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl flex items-center gap-1.5 text-xs transition"
            >
              <Printer size={14} /> Print Invoice
            </button>
          </div>

          <div className="flex gap-2">
            {order.status === 'New' && (
              <button
                onClick={() => onUpdateStatus(order.id, 'Accepted')}
                className="px-5 py-2 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs transition shadow-sm"
              >
                Accept Order
              </button>
            )}
            {order.status === 'Accepted' && (
              <button
                onClick={() => onUpdateStatus(order.id, 'Preparing')}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition shadow-sm"
              >
                Start Preparing
              </button>
            )}
            {order.status === 'Preparing' && (
              <button
                onClick={() => onUpdateStatus(order.id, 'Packed')}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs transition shadow-sm"
              >
                Mark Packed
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}