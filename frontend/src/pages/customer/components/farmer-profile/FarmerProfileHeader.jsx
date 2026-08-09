import React from 'react';
import { BadgeCheck, MapPin, Star, MessageCircle, ShieldCheck, Leaf } from 'lucide-react';
import FollowButton from './FollowButton';

export default function FarmerProfileHeader({ farm, isFollowing, onToggleFollow, onMessageFarmer }) {
  if (!farm) return null;

  return (
    <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-6 space-y-5">
      <div className="flex items-start gap-4 flex-wrap">
        <div className="w-16 h-16 rounded-2xl bg-[#00875A] text-white flex items-center justify-center font-black text-2xl shadow-sm shrink-0">
          {farm.name?.[0] ?? 'F'}
        </div>

        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h1 className="text-xl font-black text-slate-900">{farm.name}</h1>
            {farm.verified && <BadgeCheck size={16} className="text-emerald-600" />}
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
            <MapPin size={12} /> {farm.location}
          </p>
          <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
            <Star size={12} className="text-amber-400 fill-amber-400" />
            <span className="font-semibold text-slate-700">{farm.rating}</span>
            <span>({farm.reviews} reviews)</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onMessageFarmer}
            className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 rounded-xl transition"
          >
            <MessageCircle size={14} /> <span className="hidden sm:inline">Message</span>
          </button>
          <FollowButton following={isFollowing} onToggle={onToggleFollow} />
        </div>
      </div>

      {farm.bio && <p className="text-sm text-slate-600 leading-relaxed">{farm.bio}</p>}

      {farm.certifications?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {farm.certifications.map((c) => (
            <span
              key={c}
              className="flex items-center gap-1 bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full"
            >
              <ShieldCheck size={11} /> {c}
            </span>
          ))}
        </div>
      )}

      {farm.practices?.length > 0 && (
        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-600 mb-2 flex items-center gap-1.5">
            <Leaf size={13} className="text-emerald-600" /> Harvest Practices
          </p>
          <ul className="grid sm:grid-cols-2 gap-1.5">
            {farm.practices.map((p) => (
              <li key={p} className="text-xs text-slate-500 flex items-start gap-1.5">
                <span className="text-emerald-500 mt-0.5">•</span> {p}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
