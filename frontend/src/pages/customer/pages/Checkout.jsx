import React, { useContext, useState, useMemo } from 'react';
import { ArrowLeft, MapPin, Wallet, Banknote, CheckCircle2 } from 'lucide-react';
import { CartContext } from '../../../context/CartContext';
import { farms, formatLKR, deliveryFee } from '../../../data/marketplaceMockData';

const zones = Array.from(new Set(farms.flatMap((f) => f.deliveryZones)));

export default function Checkout({ onBack, onPlaced }) {
  const { cartLines, subtotal, total, placeOrder } = useContext(CartContext);
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState(zones[0] || '');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);

  const canPlace = address.trim().length > 3 && cartLines.length > 0;

  const handlePlaceOrder = () => {
    if (!canPlace) return;
    setPlacing(true);
    setTimeout(() => {
      const order = placeOrder({ address, deliveryZone, paymentMethod });
      setPlacing(false);
      onPlaced(order);
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-emerald-700"
      >
        <ArrowLeft size={16} /> Back to Cart
      </button>

      <h1 className="text-2xl font-black text-slate-900">Checkout</h1>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-5">
          {/* Delivery Address */}
          <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <MapPin size={16} className="text-emerald-600" /> Delivery Address
            </h2>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              placeholder="House no, street, city..."
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Delivery Zone</label>
              <select
                value={deliveryZone}
                onChange={(e) => setDeliveryZone(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                {zones.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Wallet size={16} className="text-emerald-600" /> Payment Method
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
                { id: 'card', label: 'Card Payment', icon: Wallet },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <Icon size={16} /> {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-5 space-y-3 h-fit">
          <h2 className="text-sm font-bold text-slate-800">Order Summary</h2>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {cartLines.map((l) => (
              <div key={l.productId} className="flex justify-between text-xs text-slate-600">
                <span className="truncate pr-2">{l.qty} × {l.product.name}</span>
                <span className="font-semibold shrink-0">{formatLKR(l.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-2 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Subtotal</span><span>{formatLKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Delivery Fee</span><span>{formatLKR(deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-800 pt-1">
              <span>Total</span><span>{formatLKR(total)}</span>
            </div>
          </div>
          <button
            disabled={!canPlace || placing}
            onClick={handlePlaceOrder}
            className="w-full mt-2 bg-[#00875A] hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl shadow-md transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={16} />
            {placing ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}