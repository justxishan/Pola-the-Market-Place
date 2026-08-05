import React from 'react';
import { Star, MessageSquare, ThumbsUp, ShieldCheck } from 'lucide-react';

export default function CustomerReviewsSection() {
  const reviews = [
    {
      id: '1',
      customer: 'Keells Supermarket Colombo',
      rating: 5,
      comment: 'Top quality Samba rice lot and red onions. Packaging was pristine.',
      date: '2026-08-02',
      verified: true,
      helpful: 12
    },
    {
      id: '2',
      customer: 'Saman Wholesale Store',
      rating: 4,
      comment: 'Good produce freshness. On-time delivery via Pola logistics.',
      date: '2026-07-28',
      verified: true,
      helpful: 8
    }
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Customer Feedback & Reviews</h3>
        <p className="text-xs text-slate-500">Public star ratings and direct farmer response channel</p>
      </div>

      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-800 text-xs">{r.customer}</span>
                {r.verified && (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md text-[10px] font-bold flex items-center gap-1">
                    <ShieldCheck size={10} /> Verified Purchase
                  </span>
                )}
              </div>
              <span className="text-[10px] text-slate-400">{r.date}</span>
            </div>

            <div className="flex items-center gap-1 text-amber-500">
              {[...Array(r.rating)].map((_, i) => (
                <Star key={i} size={12} className="fill-amber-400 text-amber-400" />
              ))}
            </div>

            <p className="text-xs text-slate-700 italic">"{r.comment}"</p>
          </div>
        ))}
      </div>
    </div>
  );
}