import React from 'react';
import { Star, PackageX } from 'lucide-react';

export default function DeliveryHistoryTable({ history }) {
  if (history.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto">
          <PackageX size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">No Deliveries Found</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">Try adjusting your search or rating filter.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
              <th className="p-3.5">Order</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Drop-off</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Earnings</th>
              <th className="p-3.5">Rating</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {history.map((h) => (
              <tr key={h.deliveryId} className="hover:bg-slate-50/90 transition">
                <td className="p-3.5">
                  {/* deliveryId and orderId are always the same value — this app
                      has no separate Delivery entity, see Batch 1's ADR in
                      models/Order.js — so there's nothing distinct to show below it. */}
                  <span className="font-bold text-slate-900 block text-sm">{String(h.orderId).slice(-8).toUpperCase()}</span>
                </td>
                <td className="p-3.5 text-slate-800 font-bold">{h.customerName}</td>
                <td className="p-3.5 text-[11px] text-slate-600 max-w-xs">{h.dropoffAddress}</td>
                <td className="p-3.5 text-slate-600">
                  {new Date(h.completedDate).toLocaleDateString('en-LK', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td className="p-3.5 font-bold text-slate-800">LKR {h.earnings.toLocaleString()}</td>
                <td className="p-3.5">
                  {h.customerRating != null ? (
                    <span className="flex items-center gap-1 text-amber-600 font-bold">
                      <Star size={12} className="fill-amber-500 text-amber-500" /> {h.customerRating}.0
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-semibold">Not rated yet</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}