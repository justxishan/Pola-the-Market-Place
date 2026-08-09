import React from 'react';
import { Package, Tag, MessageCircle, Sprout, BellOff } from 'lucide-react';

const ICONS = { order: Package, promo: Tag, chat: MessageCircle, system: Sprout };

function timeAgo(iso) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-LK');
}

export default function NotificationList({ notifications, onItemClick, emptyLabel = 'No notifications yet.' }) {
  if (notifications.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400 text-xs">
        <BellOff size={22} className="mx-auto mb-2 opacity-50" />
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {notifications.map((n) => {
        const Icon = ICONS[n.type] || Sprout;
        return (
          <button
            key={n.id}
            onClick={() => onItemClick(n)}
            className={`w-full flex items-start gap-3 text-left px-4 py-3 transition hover:bg-slate-50 ${
              !n.isRead ? 'bg-emerald-50/50' : ''
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Icon size={15} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-800 truncate">{n.title}</p>
                {!n.isRead && <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />}
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-2">{n.message}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{timeAgo(n.createdAt)}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
