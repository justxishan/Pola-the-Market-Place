import React, { useState } from 'react';
import { Bell, CheckCheck, ShoppingBag, MessageSquare, CreditCard } from 'lucide-react';

export default function NotificationsCenter() {
  const [items, setItems] = useState([
    { id: '1', title: 'New Wholesale Order #ORD-8921', time: '10 mins ago', type: 'order', read: false },
    { id: '2', title: 'Payment Received: LKR 120,000', time: '1 hour ago', type: 'payment', read: false },
    { id: '3', title: 'Keells Buyer sent a message', time: '3 hours ago', type: 'message', read: true },
  ]);

  const markAllRead = () => {
    setItems(items.map(i => ({ ...i, read: true })));
  };

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">Notifications</h3>
          <p className="text-xs text-slate-500">Important account & order alerts</p>
        </div>
        <button onClick={markAllRead} className="text-xs text-emerald-700 font-bold hover:underline flex items-center gap-1">
          <CheckCheck size={14} /> Mark Read
        </button>
      </div>

      <div className="space-y-2">
        {items.map((n) => (
          <div key={n.id} className={`p-3 rounded-xl border flex items-center gap-3 transition ${n.read ? 'bg-slate-50/50 border-slate-100 opacity-70' : 'bg-emerald-50/30 border-emerald-100'}`}>
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
              {n.type === 'order' ? <ShoppingBag size={14} /> : n.type === 'payment' ? <CreditCard size={14} /> : <MessageSquare size={14} />}
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-slate-800">{n.title}</p>
              <p className="text-[10px] text-slate-400">{n.time}</p>
            </div>
            {!n.read && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>}
          </div>
        ))}
      </div>
    </div>
  );
}