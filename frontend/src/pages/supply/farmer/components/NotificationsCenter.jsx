import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck, ShoppingBag, MessageSquare, Megaphone } from 'lucide-react';
import { fetchNotifications, markAllNotificationsRead } from '../../../../api/notifications';

// Batch 7 (Frontend Wiring Plan) / step 4. This is the COMPACT dashboard
// widget (components/NotificationsCenter.jsx) — a different, simpler
// component from the full page at components/notifications/NotificationsCenter.jsx
// wired in Batch 4 (which uses the fuller useNotificationLogic hook with
// tabs/filters/priority). Same data source, deliberately thinner
// presentation — just the 5 most recent, a "mark all read" action, and no
// per-item read toggle (matches the old mock's scope; use the full
// Notifications page for anything more granular).
const TYPE_ICON = {
  order: ShoppingBag,
  chat: MessageSquare,
  promo: Megaphone,
  system: Bell,
};

const formatTimestamp = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const diffMin = Math.round((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  return date.toISOString().slice(0, 10);
};

export default function NotificationsCenter() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    fetchNotifications({ limit: 5 })
      .then((data) => {
        const list = Array.isArray(data) ? data : data.items || [];
        setItems(list.slice(0, 5));
        setError('');
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load notifications'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not mark notifications read');
    }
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

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{error}</div>
      )}

      <div className="space-y-2">
        {loading ? (
          <p className="text-xs text-slate-400 text-center py-4">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">You're all caught up.</p>
        ) : (
          items.map((n) => {
            const Icon = TYPE_ICON[n.type] || Bell;
            return (
              <div
                key={n._id}
                className={`p-3 rounded-xl border flex items-center gap-3 transition ${
                  n.isRead ? 'bg-slate-50/50 border-slate-100 opacity-70' : 'bg-emerald-50/30 border-emerald-100'
                }`}
              >
                <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                  <Icon size={14} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                  <p className="text-[10px] text-slate-400">{formatTimestamp(n.createdAt)}</p>
                </div>
                {!n.isRead && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}