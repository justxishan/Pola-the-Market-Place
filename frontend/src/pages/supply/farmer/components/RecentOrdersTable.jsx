import React, { useState, useEffect } from 'react';
import { Eye, ArrowUpRight } from 'lucide-react';
import { getFarmerOrders } from '../../../../api/farmerOrders';
import { STATUS_LABELS } from '../pages/OrderPipeline';

// Batch 7 (Frontend Wiring Plan) / step 2. Reuses the same
// getFarmerOrders() call OrderPipeline.jsx (Batch 1) already uses — just
// with a limit — instead of a second, separate fetch mechanism. Also reuses
// OrderPipeline's exported STATUS_LABELS so this widget's status vocabulary
// never drifts from the pipeline page's.
//
// NOTE: this reads `o.status`, matching OrderPipeline.jsx's toUiShape,
// which does the same. If that turns out to be wrong against the real
// Order model (the backend's orderService.js sets `order.orderStatus`, not
// `.status` — worth double-checking against the actual API response),
// both this file and OrderPipeline.jsx need the same one-word fix.
const STATUS_BADGE = {
  Placed: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-blue-100 text-blue-800',
  Preparing: 'bg-blue-100 text-blue-800',
  OutForDelivery: 'bg-blue-100 text-blue-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-800',
};

const formatLKR = (n) => `LKR ${Number(n || 0).toLocaleString()}`;

export default function RecentOrdersTable({ onNavigate }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getFarmerOrders({ limit: 5 })
      .then((data) => {
        const items = Array.isArray(data) ? data : data.items || [];
        setOrders(items.slice(0, 5));
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load recent orders'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">Recent Buyer Orders</h3>
          <p className="text-xs text-slate-500">Live order activity from direct marketplace purchasers</p>
        </div>
        <button
          onClick={() => onNavigate && onNavigate('orders')}
          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
        >
          <span>View All Pipeline</span>
          <ArrowUpRight size={14} />
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium">{error}</div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase border-b border-slate-200">
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Items</th>
              <th className="p-3.5">Total Amount</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Date & Time</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-400">Loading…</td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-400">No orders yet.</td>
              </tr>
            ) : (
              orders.map((o) => {
                const buyer = [o.customerId?.firstName, o.customerId?.lastName].filter(Boolean).join(' ') || 'Customer';
                const itemsSummary = (o.items || [])
                  .map((it) => it.productId?.productName || it.productName)
                  .filter(Boolean)
                  .join(', ') || '—';

                return (
                  <tr key={o._id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3.5 font-bold text-slate-900">#{String(o._id).slice(-6).toUpperCase()}</td>
                    <td className="p-3.5 font-semibold text-slate-800">{buyer}</td>
                    <td className="p-3.5 text-slate-600">{itemsSummary}</td>
                    <td className="p-3.5 font-bold text-emerald-800">{formatLKR(o.totalAmount)}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_BADGE[o.status] || 'bg-slate-100 text-slate-700'}`}>
                        {STATUS_LABELS[o.status] || o.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-[11px] text-slate-400">
                      {o.createdAt ? new Date(o.createdAt).toLocaleString() : ''}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => onNavigate && onNavigate('orders')}
                        className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition"
                        title="View in Pipeline"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
