import React, { useState, useEffect } from 'react';
import { ShoppingBag, MessageSquare, Megaphone, Bell } from 'lucide-react';
import { fetchNotifications } from '../../../../api/notifications';

// Batch 7 (Frontend Wiring Plan) / step 6. There's no single backend
// "activity feed" endpoint, and the plan is explicit that this batch
// shouldn't invent one — so this composes the timeline client-side from
// the same GET /notifications surface the compact NotificationsCenter
// widget and the full Notifications page already use. Every event shown
// is a real Notification doc; nothing here is fabricated.
const TYPE_ICON = {
  order: { icon: ShoppingBag, bg: 'bg-emerald-100 text-emerald-700' },
  chat: { icon: MessageSquare, bg: 'bg-teal-100 text-teal-700' },
  promo: { icon: Megaphone, bg: 'bg-amber-100 text-amber-700' },
  system: { icon: Bell, bg: 'bg-slate-100 text-slate-700' },
};

// Small local copy of the same relative-time formatting
// useNotificationLogic.js uses — that helper isn't exported from there, and
// this is a five-line pure function, so duplicating it here beats reaching
// into another page's internals for it.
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

export default function ActivityTimeline() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications({ limit: 5 })
      .then((data) => {
        const items = Array.isArray(data) ? data : data.items || [];
        setEvents(items.slice(0, 5));
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load recent activity'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Recent Activity</h3>
        <p className="text-xs text-slate-500">Latest updates on your account</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{error}</div>
      )}

      {loading ? (
        <p className="text-xs text-slate-400 text-center py-4">Loading…</p>
      ) : events.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-4">No recent activity yet.</p>
      ) : (
        <div className="relative pl-4 border-l-2 border-slate-100 space-y-4 my-2">
          {events.map((n) => {
            const { icon: Icon, bg } = TYPE_ICON[n.type] || TYPE_ICON.system;
            return (
              <div key={n._id} className="relative flex items-start gap-3">
                <span className={`absolute -left-[25px] top-0 p-1 rounded-full ${bg} ring-4 ring-white`}>
                  <Icon size={12} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                  <p className="text-[10px] text-slate-400">{formatTimestamp(n.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}