import React, { useState } from 'react';
import StarRating from './StarRating';

// Phase 1 / Step 6 (Reviews). onSubmit is now expected to be async (it hits
// POST /products/:id/reviews via BuyerLayout's addReview) and can throw —
// e.g. "You can only review products from orders that have been delivered
// to you" (400) or "You have already reviewed this product" (409). Mirrors
// the await/error pattern already used in CancelOrderModal.jsx.
export default function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a star rating.');
      return;
    }
    if (!comment.trim()) {
      setError('Please write a short comment.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({ rating, comment: comment.trim() });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not post your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-700 font-medium">
        Thanks for your review!
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white/90 border border-slate-200/80 rounded-2xl p-4 space-y-3">
      <p className="text-sm font-bold text-slate-800">Write a review</p>
      <StarRating value={rating} onChange={(v) => { setRating(v); setError(''); }} size={22} />
      <textarea
        value={comment}
        onChange={(e) => { setComment(e.target.value); setError(''); }}
        placeholder="Share your thoughts about this product..."
        rows={3}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
      />
      {error && <p className="text-xs font-medium text-rose-500">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="bg-[#00875A] hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition disabled:opacity-50"
      >
        {submitting ? 'Posting…' : 'Submit Review'}
      </button>
    </form>
  );
}
