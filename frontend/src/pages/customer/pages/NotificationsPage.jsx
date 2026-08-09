import React from 'react';
import NotificationList from '../components/notifications/NotificationList';

export default function NotificationsPage({ notifications, unreadCount, onItemClick, onMarkAllRead }) {
  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500">Updates on your orders, messages, and deals.</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 shrink-0"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="bg-white/90 border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <NotificationList notifications={notifications} onItemClick={onItemClick} />
      </div>
    </div>
  );
}
