import React from 'react';
import { Search, X } from 'lucide-react';

// Batch 3. backend/models/Notification.js only tracks
// `type: 'order' | 'promo' | 'chat' | 'system'` — not the mock's richer
// delivery/payment/account/rating taxonomy, which has no backend
// equivalent. Same fix Farmer's useNotificationLogic.js already applied
// to this exact mismatch for its own portal.
const TYPE_FILTERS = ['All', 'order', 'promo', 'chat', 'system'];

export default function NotificationFilterBar({
  searchQuery, setSearchQuery,
  selectedType, setSelectedType,
  showUnreadOnly, setShowUnreadOnly,
}) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
      <div className="relative w-full">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search notifications..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
            <X size={14} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
        {TYPE_FILTERS.map((t) => (
          <button
            key={t}
            onClick={() => setSelectedType(t)}
            className={`px-2.5 py-1.5 rounded-xl font-bold capitalize transition ${
              selectedType === t ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {t}
          </button>
        ))}

        <label className="flex items-center gap-1.5 ml-auto font-bold text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showUnreadOnly}
            onChange={(e) => setShowUnreadOnly(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Unread only
        </label>
      </div>
    </div>
  );
}