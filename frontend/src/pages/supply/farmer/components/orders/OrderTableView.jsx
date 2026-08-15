import React, { useState } from 'react';
import {
  Eye,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Printer,
  Truck,
  MapPin,
  ShoppingBag
} from 'lucide-react';

// Updated in Batch 1 (Frontend Wiring Plan). Status badges/actions now match
// the six real backend statuses. `onUpdateStatus` is called directly for
// transitions that don't need extra input (Confirm/Prepare/Dispatch);
// `onRequestReject` opens OrderRejectModal.jsx since reject needs a reason.
// Also dropped the "Delivery Method"/"ETA" column — those fields aren't on
// the Order model per the backend plan, so showing them would just be
// fabricated data.

const STATUS_STYLES = {
  Placed: 'bg-blue-100 text-blue-800 border-blue-200',
  Confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Preparing: 'bg-amber-100 text-amber-800 border-amber-200',
  OutForDelivery: 'bg-teal-100 text-teal-800 border-teal-200',
  Delivered: 'bg-emerald-200 text-emerald-950 border-emerald-400',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

const STATUS_LABELS = {
  Placed: 'Placed',
  Confirmed: 'Confirmed',
  Preparing: 'Preparing',
  OutForDelivery: 'Out for Delivery',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
};

export default function OrderTableView({
  orders,
  selectedOrders,
  setSelectedOrders,
  onViewDetails,
  onUpdateStatus,
  onRequestReject,
  onPrintInvoice
}) {
  const [expandedRow, setExpandedRow] = useState(null);

  const toggleSelectAll = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map((o) => o.id));
    }
  };

  const toggleSelectOrder = (id) => {
    if (selectedOrders.includes(id)) {
      setSelectedOrders(selectedOrders.filter((i) => i !== id));
    } else {
      setSelectedOrders([...selectedOrders, id]);
    }
  };

  const getStatusBadge = (status) => (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_STYLES[status] || 'bg-slate-100 text-slate-700'}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );

  const getPaymentBadge = (status) =>
    status === 'Paid' ? (
      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
        Paid
      </span>
    ) : (
      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
        Pending COD
      </span>
    );

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
          <ShoppingBag size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">No Orders Found</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          No customer orders match your current filter or search criteria. Try resetting filters.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200 sticky top-0 z-10">
              <th className="p-3.5 w-10 text-center">
                <input
                  type="checkbox"
                  checked={selectedOrders.length === orders.length && orders.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
              </th>
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Ordered Products</th>
              <th className="p-3.5">Total Amount</th>
              <th className="p-3.5">Payment</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5 text-right">Quick Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {orders.map((order) => {
              const isSelected = selectedOrders.includes(order.id);
              const isExpanded = expandedRow === order.id;

              return (
                <React.Fragment key={order.id}>
                  <tr className={`hover:bg-slate-50/90 transition ${isSelected ? 'bg-emerald-50/40' : ''}`}>
                    <td className="p-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOrder(order.id)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="p-3.5 font-black text-slate-900">
                      <button onClick={() => setExpandedRow(isExpanded ? null : order.id)} className="flex items-center gap-1 hover:text-emerald-700">
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        <span>{order.id}</span>
                      </button>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-800">{order.customerName}</div>
                      <span className="text-[10px] text-slate-400 block">{order.customerPhone}</span>
                    </td>
                    <td className="p-3.5 max-w-xs truncate">
                      <span className="font-semibold">{order.itemsSummary}</span>
                      <span className="text-[10px] text-slate-400 block">{order.itemCount} items total</span>
                    </td>
                    <td className="p-3.5 font-extrabold text-emerald-800">
                      LKR {order.totalAmount.toLocaleString()}
                    </td>
                    <td className="p-3.5">{getPaymentBadge(order.paymentStatus)}</td>
                    <td className="p-3.5">{getStatusBadge(order.status)}</td>
                    <td className="p-3.5">
                      <div className="text-slate-700 font-bold">{order.orderDate}</div>
                    </td>
                    <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => onViewDetails(order)}
                        className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition"
                        title="View Complete Order"
                      >
                        <Eye size={15} />
                      </button>

                      {order.status === 'Placed' && (
                        <>
                          <button
                            onClick={() => onUpdateStatus(order.id, 'Confirmed')}
                            className="p-1.5 text-emerald-700 hover:bg-emerald-100 rounded-lg transition"
                            title="Confirm Order"
                          >
                            <CheckCircle2 size={15} />
                          </button>
                          <button
                            onClick={() => onRequestReject(order.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg transition"
                            title="Reject Order"
                          >
                            <XCircle size={15} />
                          </button>
                        </>
                      )}

                      {order.status === 'Confirmed' && (
                        <>
                          <button
                            onClick={() => onUpdateStatus(order.id, 'Preparing')}
                            className="px-2 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded-lg text-[10px] font-bold transition"
                          >
                            Prepare
                          </button>
                          <button
                            onClick={() => onRequestReject(order.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg transition"
                            title="Reject Order"
                          >
                            <XCircle size={15} />
                          </button>
                        </>
                      )}

                      {order.status === 'Preparing' && (
                        <button
                          onClick={() => onUpdateStatus(order.id, 'OutForDelivery')}
                          className="px-2 py-1 bg-teal-50 text-teal-800 hover:bg-teal-100 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
                        >
                          <Truck size={12} /> Dispatch
                        </button>
                      )}

                      <button
                        onClick={() => onPrintInvoice(order)}
                        className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition"
                        title="Print Invoice"
                      >
                        <Printer size={15} />
                      </button>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-slate-50/80 border-b border-slate-200">
                      <td colSpan="9" className="p-4 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3 rounded-xl border border-slate-200/80">
                          <div>
                            <span className="font-bold text-slate-400 text-[10px] uppercase block">Delivery Address</span>
                            <span className="font-semibold text-slate-800 flex items-center gap-1">
                              <MapPin size={12} className="text-emerald-600" /> {order.deliveryAddress || 'Not on file'}
                            </span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-400 text-[10px] uppercase block">Customer Notes</span>
                            <span className="text-slate-600 italic">"{order.customerNotes || 'No special instructions provided.'}"</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => onViewDetails(order)}
                              className="px-3 py-1.5 bg-[#00875A] text-white font-bold rounded-lg text-[11px]"
                            >
                              Open Drawer View
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
