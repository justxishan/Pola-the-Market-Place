import React, { useState } from 'react';
import { Star, ThumbsUp, Sparkles, Send } from 'lucide-react';

export function FeedbackSection({ onSubmitSuccess }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackType, setFeedbackType] = useState('Suggestion');
  const [suggestionText, setSuggestionText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!suggestionText.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSuggestionText('');
      setRating(5);
      onSubmitSuccess('Thank you for your feedback! Your review directly influences our platform roadmap.');
    }, 600);
  };

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl">
          <ThumbsUp size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Send Experience Feedback</h2>
          <p className="text-xs text-slate-500 mt-0.5">Rate your trading experience and request new portal features</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 text-xs">
        {/* Star Rating Selection */}
        <div>
          <label className="block text-slate-700 font-bold mb-2">Rate Your Platform Experience</label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoverRating || rating);
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    size={28}
                    className={`${
                      active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    } transition-colors`}
                  />
                </button>
              );
            })}
            <span className="ml-3 font-extrabold text-sm text-slate-800">
              {rating} / 5 ({rating === 5 ? 'Excellent' : rating === 4 ? 'Good' : rating === 3 ? 'Average' : 'Needs Improvement'})
            </span>
          </div>
        </div>

        {/* Feedback Category */}
        <div>
          <label className="block text-slate-700 font-bold mb-1.5">Feedback Type</label>
          <div className="flex flex-wrap gap-2">
            {['Suggestion', 'Feature Request', 'UI & Accessibility', 'General Feedback'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFeedbackType(type)}
                className={`px-3.5 py-2 rounded-xl font-bold transition ${
                  feedbackType === type
                    ? 'bg-[#00875A] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Suggestion Box */}
        <div>
          <label className="block text-slate-700 font-bold mb-1.5">Your Feedback & Ideas *</label>
          <textarea
            required
            rows={4}
            placeholder="Tell us what features would help your farming and sales operations most..."
            value={suggestionText}
            onChange={(e) => setSuggestionText(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-3 bg-[#00875A] hover:bg-[#006C48] text-white font-extrabold rounded-xl transition shadow-md shadow-emerald-700/20 disabled:opacity-50"
          >
            <Sparkles size={14} />
            {isSubmitting ? 'Sending Feedback...' : 'Submit Feedback'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default FeedbackSection;