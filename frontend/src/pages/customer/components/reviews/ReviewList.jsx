import React from 'react';
import { MessageSquare } from 'lucide-react';
import StarRating from './StarRating';

export default function ReviewList({ reviews }) {
  const count = reviews.length;
  const average = count > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;

  if (count === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-10 gap-2 text-slate-400">
        <MessageSquare size={28} />
        <p className="text-sm font-medium">No reviews yet — be the first to review this product.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-2xl font-black text-slate-900">{average.toFixed(1)}</span>
        <div>
          <StarRating value={average} readOnly size={15} />
          <p className="text-xs text-slate-500 mt-0.5">
            Based on {count} review{count > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {reviews
          .slice()
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .map((review) => (
            <div key={review.id} className="bg-white/90 border border-slate-200/80 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-sm font-bold text-slate-800">{review.customerName}</p>
                <span className="text-[11px] text-slate-400">
                  {new Date(review.createdAt).toLocaleDateString('en-LK')}
                </span>
              </div>
              <StarRating value={review.rating} readOnly size={13} />
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{review.comment}</p>
            </div>
          ))}
      </div>
    </div>
  );
}
