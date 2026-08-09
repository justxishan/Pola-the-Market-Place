import React from 'react';
import { Check, Plus } from 'lucide-react';

export default function FollowButton({ following, onToggle, className = '' }) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={following}
      className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95 shrink-0 ${
        following
          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
          : 'bg-[#00875A] text-white hover:bg-emerald-700 shadow-sm'
      } ${className}`}
    >
      {following ? <Check size={14} /> : <Plus size={14} />}
      {following ? 'Following' : 'Follow'}
    </button>
  );
}
