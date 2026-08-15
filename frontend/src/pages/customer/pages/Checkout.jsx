import React, { useContext, useState } from 'react';
import { ArrowLeft, MapPin, Wallet, Banknote, CheckCircle2, Plus, Star } from 'lucide-react';
import { CartContext } from '../../../context/CartContext';
import { farms, formatLKR, deliveryFee } from '../../../data/marketplaceMockData';

const zones = Array.from(new Set(farms.flatMap((f) => f.deliveryZones)));

// Frontend uses lowercase ids for the payment picker; backend enum is PascalCase.
const PAYMENT_METHOD_MAP = { cod: 'COD', card: 'Card' };

export default function Checkout({ addresses, onManageAddresses, onBack, onPlaced }) {
  const { cartLines, subtotal, total, placeOrder } = useContext(CartContext);
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0] || null;
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.addressId || '');
  const [deliveryZone, setDeliveryZone] = useState(zones[0] || '');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState('');

  const selectedAddress = addresses.find((a) => a.addressId === selectedAddressId) || null;
  const canPlace = !!selectedAddress && cartLines.length > 0;

  const handlePlaceOrder = async () => {
    if (!canPlace) return;
    setPlacing(true);
    setPlaceError('');

    // Backend expects the address as a structured object (see Order model),
    // not a formatted string — send the same fields it's already storing.
    const deliveryAddress = {
      receiverName: selectedAddress.receiverName,
      street: selectedAddress.street,
      city: selectedAddress.city,
      district: selectedAddress.district,
      province: selectedAddress.province,
      postalCode: selectedAddress.postalCode,
    };

    try {
      // Phase 2 / Step 2.1: a cart spanning multiple farmers is split
      // server-side into one order per farmer (see backend/models/Order.js
      // ADR) — placeOrder always resolves to an ARRAY now (length 1 for
      // the common single-farmer case). onPlaced (wired up in
      // BuyerLayout.jsx) is responsible for deciding what to show.
      const orders = await placeOrder({
        deliveryAddress,
        paymentMethod: PAYMENT_METHOD_MAP[paymentMethod] || 'COD',
        notes: deliveryZone ? `Delivery zone: ${deliveryZone}` : undefined,
      });
      onPlaced(orders);
    } catch (err) {
      setPlaceError(err.response?.data?.message || 'Could not place order. Please try again.');
    } finally {
      setPlacing(false);
    }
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
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <MapPin size={16} className="text-emerald-600" /> Delivery Address
              </h2>
              <button
                onClick={onManageAddresses}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
              >
                <Plus size={12} /> Manage Addresses
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <p className="text-xs text-slate-500">You don't have any saved addresses yet.</p>
                <button
                  onClick={onManageAddresses}
                  className="text-xs font-bold text-white bg-[#00875A] hover:bg-emerald-700 px-4 py-2 rounded-xl transition"
                >
                  Add a Delivery Address
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const active = addr.addressId === selectedAddressId;
                  return (
                    <button
                      key={addr.addressId}
                      onClick={() => setSelectedAddressId(addr.addressId)}
                      className={`relative text-left rounded-xl border p-3.5 transition ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-500'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {addr.isDefault && (
                        <span className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                          <Star size={8} className="fill-white" /> Default
                        </span>
                      )}
                      <p className="text-xs font-bold text-slate-800 pr-14">{addr.receiverName}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{addr.phoneNumber}</p>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        {addr.street}, {addr.city}, {addr.district}, {addr.province} {addr.postalCode}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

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

          {placeError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
              {placeError}
            </div>
          )}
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
