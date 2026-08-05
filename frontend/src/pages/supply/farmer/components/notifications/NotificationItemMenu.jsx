import React from 'react';
import { CheckCheck, Archive, Trash2 } from 'lucide-react';

export default function NotificationItemMenu({
  notification,
  handleMarkAsRead,
  handleArchive,
  handleDelete
}) {
  return (
    <div className="absolute right-0 bottom-6 z-20 w-40 bg-white border border-slate-200 rounded-xl shadow-xl py-1 text-xs font-semibold animate-in fade-in zoom-in-95 duration-150">
      <button
        onClick={() => handleMarkAsRead(notification.id)}
        className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700"
      >
        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
        {notification.isRead ? 'Mark Unread' : 'Mark as Read'}
      </button>
      <button
        onClick={() => handleArchive(notification.id)}
        className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700"
      >
        <Archive className="w-3.5 h-3.5 text-amber-600" /> Archive
      </button>
      <button
        onClick={() => handleDelete(notification.id)}
        className="w-full px-3 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2"
      >
        <Trash2 className="w-3.5 h-3.5" /> Delete
      </button>
    </div>
  );
}