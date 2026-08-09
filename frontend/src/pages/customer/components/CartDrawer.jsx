import React, { useContext } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { CartContext } from '../../../context/CartContext';
import { formatLKR, deliveryFee } from '../../../data/marketplaceMockData';

export default function CartDrawer({ open, onClose, onCheckout }) {
  const { cartLines, subtotal, total, updateQty, removeItem } = useContext(CartContext);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed top-0 right-0 h-screen w-full max-w-sm bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <ShoppingBag size={18} className="text-emerald-600" /> Your Cart
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cartLines.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 gap-2 py-16">
              <ShoppingBag size={36} />
              <p className="text-sm font-medium">Your cart is empty</p>
              <p className="text-xs">Add some fresh produce to get started</p>
            </div>
          )}

          {cartLines.map((line) => (
            <div
              key={line.productId}
              className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-xl p-3"
            >
              <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center text-2xl shrink-0 border border-slate-100">
                {line.product.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{line.product.name}</p>
                <p className="text-[11px] text-slate-500">{formatLKR(line.product.price)} / {line.product.unit}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <button
                    onClick={() => updateQty(line.productId, line.qty - 1)}
                    className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="text-xs font-semibold w-5 text-center">{line.qty}</span>
                  <button
                    onClick={() => updateQty(line.productId, line.qty + 1)}
                    className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-xs font-bold text-slate-800">{formatLKR(line.lineTotal)}</span>
                <button
                  onClick={() => removeItem(line.productId)}
                  className="text-rose-400 hover:text-rose-600"
                  aria-label="Remove item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {cartLines.length > 0 && (
          <div className="border-t border-slate-200 p-5 space-y-2 bg-slate-50">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Subtotal</span>
              <span>{formatLKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Delivery Fee</span>
              <span>{formatLKR(deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-800 pt-1">
              <span>Total</span>
              <span>{formatLKR(total)}</span>
            </div>
            <button
              onClick={onCheckout}
              className="w-full mt-2 bg-[#00875A] hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md transition"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </>
  );
}