import React, { useContext } from 'react';
import { ArrowLeft, PackageCheck, MapPin, CreditCard } from 'lucide-react';
import { CartContext } from '../../../context/CartContext';
import { formatLKR, orderStatusStages } from '../../../data/marketplaceMockData';
import OrderStatusTimeline from '../components/OrderStatusTimeline';

export default function OrderTracking({ order, onBack }) {
  const { advanceOrderStatus } = useContext(CartContext);
  const isDelivered = order.status === 'delivered';
  const currentLabel = orderStatusStages.find((s) => s.id === order.status)?.label;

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
          <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full">
            {currentLabel}
          </span>
        </div>

        <OrderStatusTimeline status={order.status} />

        {!isDelivered && (
          <button
            onClick={() => advanceOrderStatus(order.id)}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
          >
            (Demo) Simulate next status update →
          </button>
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
      </div>
    </div>
  );
}