import React from 'react';
import { BellOff, CheckCheck } from 'lucide-react';
import NotificationItem from './NotificationItem';

export default function NotificationList({ notifications = [], onMarkRead, onMarkAllRead }) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (notifications.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto">
          <BellOff size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">No Notifications</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">Try adjusting your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">Notifications</h3>
          <p className="text-xs text-slate-500">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-xl text-xs hover:bg-blue-100 transition"
          >
            <CheckCheck size={13} /> Mark all read
          </button>
        )}
      </div>
      <div className="divide-y divide-slate-100">
        {notifications.map((n) => (
          <NotificationItem key={n.notificationId} notification={n} onMarkRead={onMarkRead} />
        ))}
      </div>
    </div>
  );
}
