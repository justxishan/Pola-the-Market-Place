import React from 'react';
import { Truck, Wallet, UserCircle, Star, Bell, Circle } from 'lucide-react';

const TYPE_META = {
  delivery: { icon: Truck, bg: 'bg-blue-100', color: 'text-blue-700' },
  payment: { icon: Wallet, bg: 'bg-teal-100', color: 'text-teal-700' },
  account: { icon: UserCircle, bg: 'bg-amber-100', color: 'text-amber-700' },
  rating: { icon: Star, bg: 'bg-purple-100', color: 'text-purple-700' },
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function NotificationItem({ notification, onMarkRead }) {
  const meta = TYPE_META[notification.notificationType] || { icon: Bell, bg: 'bg-slate-100', color: 'text-slate-600' };
  const Icon = meta.icon;

  return (
    <div
      onClick={() => !notification.isRead && onMarkRead(notification.notificationId)}
      className={`p-4 flex items-start gap-3 transition cursor-pointer ${
        notification.isRead ? 'hover:bg-slate-50/80' : 'bg-blue-50/50 hover:bg-blue-50'
      }`}
    >
      <div className={`p-2 rounded-xl ${meta.bg} ${meta.color} mt-0.5`}>
        <Icon size={15} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-xs ${notification.isRead ? 'font-bold text-slate-700' : 'font-black text-slate-900'}`}>
            {notification.title}
          </span>
          {!notification.isRead && <Circle size={7} className="fill-blue-600 text-blue-600 shrink-0" />}
        </div>
        <p className="text-xs text-slate-600 mt-1">{notification.message}</p>
        <span className="text-[10px] text-slate-400 mt-1 block">{timeAgo(notification.createdAt)}</span>
      </div>
    </div>
  );
}
