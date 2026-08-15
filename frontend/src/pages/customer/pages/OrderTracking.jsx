import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, PackageCheck, MapPin, CreditCard, MessageCircle, XCircle, Split } from 'lucide-react';
import { CartContext } from '../../../context/CartContext';
import { formatLKR, orderStatusStages, farms, cancellableOrderStatuses } from '../../../data/marketplaceMockData';
import OrderStatusTimeline from '../components/OrderStatusTimeline';
import CancelOrderModal from '../components/orders/CancelOrderModal';
import { fetchOrderById } from '../../../api/products';
import { normalizeOrder } from '../../../utils/normalizeOrder';

// `initialOrder` is whatever OrderHistory/Checkout already had in hand
// (from GET /orders/mine or the just-placed order) — shown immediately so
// the page isn't blank, then replaced with a fresh GET /orders/:id fetch so
// status reflects the current DB state rather than a possibly-stale list
// snapshot. Previously this view relied entirely on CartContext's session
// state, which is why the "(Demo) Simulate next status update" button
// existed in the first place — that's removed here since status now comes
// from the server.
export default function OrderTracking({ order: initialOrder, onBack, onMessageFarmer = () => {} }) {
  const { cancelOrder } = useContext(CartContext);
  const [order, setOrder] = useState(initialOrder);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    setOrder(initialOrder);
    if (!initialOrder?.id) return;
    let cancelled = false;
    fetchOrderById(initialOrder.id)
      .then((raw) => {
        if (!cancelled) setOrder(normalizeOrder(raw));
      })
      .catch(() => {
        // Keep showing the initial order if the refresh fails — better than a blank page.
      });
    return () => { cancelled = true; };
  }, [initialOrder]);

  if (!order) return null;

  const isDelivered = order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';
  const canCancel = cancellableOrderStatuses.includes(order.status);
  const currentLabel = isCancelled ? 'Cancelled' : orderStatusStages.find((s) => s.id === order.status)?.label;

  const orderFarms = useMemo(() => {
    const farmIds = [...new Set(order.lines.map((l) => l.farmerId))];
    return farmIds.map((id) => farms.find((f) => f.id === id)).filter(Boolean);
  }, [order.lines]);

  // Phase 2 / Step 2.1: a cart spanning multiple farmers is split
  // server-side into one order per farmer — this order's totals/status
  // only ever reflect ONE farmer's items. siblingOrderIds (populated by
  // GET /orders/:id) tells us whether this checkout produced others, so
  // the customer isn't left wondering why their total looks smaller than
  // what they expected to pay for the whole cart.
  const siblingCount = order.siblingOrderIds?.length || 0;

  return (
    <div className="space-y-6 max-w-3xl">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-emerald-700"
      >
        <ArrowLeft size={16} /> Back to Orders
      </button>

      {siblingCount > 0 && (
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl px-4 py-3">
          <Split size={14} className="mt-0.5 shrink-0" />
          <p>
            This checkout included items from more than one farm, so it was split into{' '}
            <strong>{siblingCount + 1} separate orders</strong> — this is one of them. Check{' '}
            <strong>My Orders</strong> for the others; each is tracked and can be cancelled independently.
          </p>
        </div>
      )}

      <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-xl font-black text-slate-900">Order {order.displayCode}</h1>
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

        {!isDelivered && !isCancelled && canCancel && (
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => setCancelling(true)}
              className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600"
            >
              <XCircle size={14} /> Cancel Order
            </button>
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
          onConfirm={async (reason) => {
            const updated = await cancelOrder(order.id, reason);
            setOrder(updated);
            setCancelling(false);
          }}
        />
      )}
    </div>
  );
}
