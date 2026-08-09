import React, { useState } from 'react';
import StarRating from './StarRating';

export default function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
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
    onSubmit({ rating, comment: comment.trim() });
    setSubmitted(true);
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
        className="bg-[#00875A] hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition"
      >
        Submit Review
      </button>
    </form>
  );
}
