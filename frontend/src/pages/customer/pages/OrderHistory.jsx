import React, { useContext } from 'react';
import { PackageSearch, ChevronRight } from 'lucide-react';
import { CartContext } from '../../../context/CartContext';
import { formatLKR, orderStatusStages } from '../../../data/marketplaceMockData';

export default function OrderHistory({ onOpenOrder, onNavigateShop }) {
  const { orders } = useContext(CartContext);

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
          const statusLabel = orderStatusStages.find((s) => s.id === order.status)?.label;
          return (
            <button
              key={order.id}
              onClick={() => onOpenOrder(order)}
              className="w-full flex items-center justify-between bg-white/90 border border-slate-200/80 rounded-2xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all text-left"
            >
              <div>
                <p className="text-sm font-bold text-slate-800">{order.id}</p>
                <p className="text-xs text-slate-500">
                  {order.lines.length} item{order.lines.length > 1 ? 's' : ''} · {formatLKR(order.total)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {new Date(order.placedAt).toLocaleDateString('en-LK')}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full">
                  {statusLabel}
                </span>
                <ChevronRight size={16} className="text-slate-400" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}