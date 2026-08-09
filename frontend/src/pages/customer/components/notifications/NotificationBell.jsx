import React, { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';
import NotificationList from './NotificationList';

export default function NotificationBell({ notifications, unreadCount, onItemClick, onMarkAllRead, onViewAll }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const preview = notifications.slice(0, 5);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`relative p-2 rounded-xl transition ${
          open ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
        }`}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white border border-slate-200/80 rounded-2xl shadow-xl z-40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <p className="text-xs font-bold text-slate-800">Notifications</p>
            {unreadCount > 0 && (
              <button onClick={onMarkAllRead} className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            <NotificationList
              notifications={preview}
              onItemClick={(n) => {
                setOpen(false);
                onItemClick(n);
              }}
            />
          </div>

          <button
            onClick={() => {
              setOpen(false);
              onViewAll();
            }}
            className="w-full text-center text-xs font-semibold text-emerald-600 hover:bg-slate-50 py-2.5 border-t border-slate-100"
          >
            View all
          </button>
        </div>
      )}
    </div>
  );
}
