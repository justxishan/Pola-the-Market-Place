import React, { useContext, useMemo, useState } from 'react';
import { ArrowLeft, PackageCheck, MapPin, CreditCard, MessageCircle, XCircle } from 'lucide-react';
import { CartContext } from '../../../context/CartContext';
import { formatLKR, orderStatusStages, farms, cancellableOrderStatuses } from '../../../data/marketplaceMockData';
import OrderStatusTimeline from '../components/OrderStatusTimeline';
import CancelOrderModal from '../components/orders/CancelOrderModal';

export default function OrderTracking({ order, onBack, onMessageFarmer = () => {} }) {
  const { advanceOrderStatus, cancelOrder } = useContext(CartContext);
  const [cancelling, setCancelling] = useState(false);
  const isDelivered = order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';
  const canCancel = cancellableOrderStatuses.includes(order.status);
  const currentLabel = isCancelled ? 'Cancelled' : orderStatusStages.find((s) => s.id === order.status)?.label;

  const orderFarms = useMemo(() => {
    const farmIds = [...new Set(order.lines.map((l) => l.product.farmId))];
    return farmIds.map((id) => farms.find((f) => f.id === id)).filter(Boolean);
  }, [order.lines]);

  return (
    <div className="space-y-6 max-w-3xl">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-emerald-700"
      >
        <ArrowLeft size={16} /> Back to Orders
      </button>

      <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-xl font-black text-slate-900">Order {order.id}</h1>
            <p className="text-xs text-slate-500">
              Placed {new Date(order.placedAt).toLocaleString('en-LK')}
            </p>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1.5 rounded-full ${
              isCancelled ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {currentLabel}
          </span>
        </div>

        <OrderStatusTimeline status={order.status} />

        {!isDelivered && !isCancelled && (
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => advanceOrderStatus(order.id)}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
            >
              (Demo) Simulate next status update →
            </button>
            {canCancel && (
              <button
                onClick={() => setCancelling(true)}
                className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600"
              >
                <XCircle size={14} /> Cancel Order
              </button>
            )}
          </div>
        )}

        {isCancelled && order.cancelReason && (
          <div className="bg-rose-50 border border-rose-100 rounded-xl px-4 py-3">
            <p className="text-xs font-bold text-rose-600">Cancellation reason</p>
            <p className="text-xs text-rose-500 mt-0.5">{order.cancelReason}</p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <MapPin size={13} className="text-emerald-600" /> Delivering To
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">{order.address}</p>
            <p className="text-xs text-slate-500">Zone: {order.deliveryZone}</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <CreditCard size={13} className="text-emerald-600" /> Payment
            </p>
            <p className="text-xs text-slate-600">
              {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card Payment'}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
            <PackageCheck size={13} className="text-emerald-600" /> Items
          </p>
          {order.lines.map((l) => (
            <div key={l.productId} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-2">
              <span className="text-slate-600">{l.qty} × {l.product.name}</span>
              <span className="font-semibold text-slate-800">{formatLKR(l.lineTotal)}</span>
            </div>
          ))}
          <div className="flex justify-between text-sm font-bold text-slate-800 pt-2 border-t border-slate-100 mt-2">
            <span>Total</span>
            <span>{formatLKR(order.total)}</span>
          </div>
        </div>

        {orderFarms.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-600">Questions about this order?</p>
            <div className="flex flex-wrap gap-2">
              {orderFarms.map((farm) => (
                <button
                  key={farm.id}
                  onClick={() => onMessageFarmer(farm.id)}
                  className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-xl transition"
                >
                  <MessageCircle size={13} /> Message {farm.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {cancelling && (
        <CancelOrderModal
          order={order}
          onClose={() => setCancelling(false)}
          onConfirm={(reason) => {
            cancelOrder(order.id, reason);
            setCancelling(false);
          }}
        />
      )}
    </div>
  );
}
