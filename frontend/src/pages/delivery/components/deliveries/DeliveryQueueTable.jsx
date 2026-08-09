import React from 'react';
import { Eye, CheckCircle2, XCircle, Truck, PackageCheck, Package, MapPin } from 'lucide-react';

const STATUS_BADGE = {
  Assigned: 'bg-slate-100 text-slate-700',
  Accepted: 'bg-blue-100 text-blue-700',
  'Picked Up': 'bg-indigo-100 text-indigo-700',
  'In Transit': 'bg-amber-100 text-amber-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-rose-100 text-rose-700',
};

export default function DeliveryQueueTable({ deliveries, onView, onAccept, onReject, onMarkPickedUp, onConfirmDelivery }) {
  if (deliveries.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto">
          <Package size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">No Deliveries Found</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">Try adjusting your search or status filter.</p>
      </div>
    );
  }

  const renderActions = (d) => {
    if (d.deliveryStatus === 'Assigned') {
      return (
        <>
          <button onClick={() => onAccept(d)} className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition" title="Accept">
            <CheckCircle2 size={15} />
          </button>
          <button onClick={() => onReject(d)} className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-slate-100 rounded-lg transition" title="Reject">
            <XCircle size={15} />
          </button>
        </>
      );
    }
    if (d.deliveryStatus === 'Accepted') {
      return (
        <button onClick={() => onMarkPickedUp(d)} className="p-1.5 text-indigo-600 hover:text-indigo-700 hover:bg-slate-100 rounded-lg transition" title="Mark Picked Up">
          <Truck size={15} />
        </button>
      );
    }
    if (d.deliveryStatus === 'Picked Up' || d.deliveryStatus === 'In Transit') {
      return (
        <button onClick={() => onConfirmDelivery(d)} className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition" title="Confirm Delivery">
          <PackageCheck size={15} />
        </button>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
              <th className="p-3.5">Order</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Route</th>
              <th className="p-3.5">Distance / COD</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {deliveries.map((d) => (
              <tr key={d.deliveryId} className="hover:bg-slate-50/90 transition">
                <td className="p-3.5">
                  <span className="font-bold text-slate-900 block text-sm">{d.orderId}</span>
                  <span className="text-[10px] text-slate-400 font-mono">ID: {d.deliveryId}</span>
                </td>
                <td className="p-3.5">
                  <span className="block text-slate-800 font-bold">{d.customerName}</span>
                  <span className="block text-[11px] text-slate-500">{d.customerPhone}</span>
                </td>
                <td className="p-3.5 max-w-xs">
                  <span className="flex items-center gap-1 text-[11px] text-slate-600">
                    <MapPin size={10} className="text-slate-400 shrink-0" /> {d.pickupLocation}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-600 mt-0.5">
                    <MapPin size={10} className="text-blue-500 shrink-0" /> {d.dropoffAddress}
                  </span>
                </td>
                <td className="p-3.5 text-slate-600">
                  <span className="block">{d.distance}</span>
                  <span className="block text-[11px] font-bold text-slate-800">LKR {d.codAmount.toLocaleString()}</span>
                </td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${STATUS_BADGE[d.deliveryStatus]}`}>
                    {d.deliveryStatus}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                  <button onClick={() => onView(d)} className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition" title="View Details">
                    <Eye size={15} />
                  </button>
                  {renderActions(d)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}