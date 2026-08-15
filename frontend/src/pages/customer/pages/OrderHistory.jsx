import React, { useContext, useState } from 'react';
import { PackageSearch, ChevronRight, Star, XCircle } from 'lucide-react';
import { CartContext } from '../../../context/CartContext';
import { formatLKR, orderStatusStages, cancellableOrderStatuses } from '../../../data/marketplaceMockData';
import CancelOrderModal from '../components/orders/CancelOrderModal';

export default function OrderHistory({ onOpenOrder, onNavigateShop, onOpenProduct = () => {} }) {
  const { orders, ordersLoading, cancelOrder } = useContext(CartContext);
  const [cancellingOrder, setCancellingOrder] = useState(null);

  if (ordersLoading) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-24 gap-3 text-slate-400">
        <p className="text-sm font-medium">Loading your orders…</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-24 gap-3 text-slate-400">
        <PackageSearch size={40} />
        <p className="text-sm font-medium">You haven't placed any orders yet</p>
        <button
          onClick={onNavigateShop}
          className="mt-2 bg-[#00875A] hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="text-2xl font-black text-slate-900">My Orders</h1>
      <div className="space-y-3">
        {orders.map((order) => {
          const isCancelled = order.status === 'cancelled';
          const statusLabel = isCancelled ? 'Cancelled' : orderStatusStages.find((s) => s.id === order.status)?.label;
          const isDelivered = order.status === 'delivered';
          const canCancel = cancellableOrderStatuses.includes(order.status);
          return (
            <div
              key={order.id}
              className="bg-white/90 border border-slate-200/80 rounded-2xl p-4 hover:shadow-md transition-all"
            >
              <button
                onClick={() => onOpenOrder(order)}
                className="w-full flex items-center justify-between text-left"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800">{order.displayCode}</p>
                  <p className="text-xs text-slate-500">
                    {order.lines.length} item{order.lines.length > 1 ? 's' : ''} · {formatLKR(order.total)}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(order.placedAt).toLocaleDateString('en-LK')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      isCancelled ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {statusLabel}
                  </span>
                  <ChevronRight size={16} className="text-slate-400" />
                </div>
              </button>

              {isDelivered && (
                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                  {order.lines.map((line) => (
                    <button
                      key={line.productId}
                      onClick={() => onOpenProduct(line.product)}
                      className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition"
                    >
                      <Star size={11} /> Review {line.product.name}
                    </button>
                  ))}
                </div>
              )}

              {canCancel && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setCancellingOrder(order)}
                    className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-500 hover:text-rose-600"
                  >
                    <XCircle size={13} /> Cancel Order
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {cancellingOrder && (
        <CancelOrderModal
          order={cancellingOrder}
          onClose={() => setCancellingOrder(null)}
          onConfirm={async (reason) => {
            // Throwing here (e.g. order moved past "cancellable" server-side
            // between page load and click) leaves the modal open to show the
            // error — see CancelOrderModal.jsx.
            await cancelOrder(cancellingOrder.id, reason);
            setCancellingOrder(null);
          }}
        />
      )}
    </div>
  );
}
