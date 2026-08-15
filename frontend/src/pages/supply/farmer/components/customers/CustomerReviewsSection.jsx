import React, { useState, useEffect, useCallback } from 'react';
import { Star, MessageSquare, ShieldCheck, Send } from 'lucide-react';
import { fetchMyProducts, fetchProductReviews } from '../../../../../api/products';
import { respondToReview } from '../../../../../api/reviews';

// Batch 4 (Frontend Wiring Plan) — there's no farmer-scoped "all my reviews"
// endpoint on the backend (only GET /api/products/:id/reviews, per product,
// see backend Batch 5), so this loads the farmer's own products first via
// fetchMyProducts() and then fans out one fetchProductReviews() call per
// product, merging the results. Fine at this scale; if a farmer's catalog
// grows large this is the first thing to revisit (a real
// GET /api/farmers/reviews endpoint would replace the fan-out entirely).
export default function CustomerReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Per-review UI state for the response composer — keyed by review id so
  // multiple cards can be mid-edit independently.
  const [openReplyId, setOpenReplyId] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [respondError, setRespondError] = useState('');

  const loadReviews = useCallback(() => {
    setLoading(true);
    setLoadError('');
    fetchMyProducts()
      .then((products) =>
        Promise.all(
          products.map((product) =>
            fetchProductReviews(product._id, { limit: 50 })
              .then((result) => (result.items || []).map((r) => ({
                ...r,
                productId: product._id,
                productName: product.productName,
              })))
              // One product's review fetch failing shouldn't blank out every
              // other product's reviews — treat it as "no reviews found" for
              // that product rather than failing the whole page.
              .catch(() => [])
          )
        )
      )
      .then((perProduct) => {
        const merged = perProduct.flat().sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setReviews(merged);
      })
      .catch((err) => {
        setLoadError(err.response?.data?.message || 'Could not load reviews');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleOpenReply = (reviewId) => {
    setRespondError('');
    setOpenReplyId(reviewId);
  };

  const handleDraftChange = (reviewId, value) => {
    setReplyDrafts((prev) => ({ ...prev, [reviewId]: value }));
  };

  const handleSubmitReply = (review) => {
    const comment = (replyDrafts[review.id] || '').trim();
    if (!comment) return;

    setRespondError('');
    setSubmittingId(review.id);
    respondToReview(review.productId, review.id, comment)
      .then((updated) => {
        setReviews((prev) =>
          prev.map((r) =>
            r.id === review.id
              ? {
                  ...r,
                  farmerResponse: updated.farmerResponse || {
                    comment,
                    respondedAt: new Date().toISOString(),
                  },
                }
              : r
          )
        );
        setOpenReplyId(null);
        setReplyDrafts((prev) => {
          const next = { ...prev };
          delete next[review.id];
          return next;
        });
      })
      .catch((err) => {
        setRespondError(err.response?.data?.message || 'Failed to post response');
      })
      .finally(() => setSubmittingId(null));
  };

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Customer Feedback & Reviews</h3>
        <p className="text-xs text-slate-500">Public star ratings and direct farmer response channel</p>
      </div>

      {loadError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {loadError}
        </div>
      )}
      {respondError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {respondError}
        </div>
      )}

      {loading ? (
        <p className="text-xs text-slate-400 text-center py-6">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-6">No reviews yet for your products.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 text-xs">{r.customerName}</span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md text-[10px] font-bold flex items-center gap-1">
                    <ShieldCheck size={10} /> Verified Purchase
                  </span>
                  <span className="px-2 py-0.5 bg-slate-200/80 text-slate-600 rounded-md text-[10px] font-bold">
                    {r.productName}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">{(r.createdAt || '').slice(0, 10)}</span>
              </div>

              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(r.rating)].map((_, i) => (
                  <Star key={i} size={12} className="fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-xs text-slate-700 italic">"{r.comment}"</p>

              {r.farmerResponse ? (
                <div className="mt-2 p-3 bg-white rounded-xl border border-emerald-200/80 flex gap-2">
                  <MessageSquare size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-emerald-700">Your response</p>
                    <p className="text-xs text-slate-700">{r.farmerResponse.comment}</p>
                  </div>
                </div>
              ) : openReplyId === r.id ? (
                <div className="mt-2 space-y-2">
                  <textarea
                    value={replyDrafts[r.id] || ''}
                    onChange={(e) => handleDraftChange(r.id, e.target.value)}
                    placeholder="Write a response to this customer..."
                    rows={2}
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSubmitReply(r)}
                      disabled={submittingId === r.id || !(replyDrafts[r.id] || '').trim()}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00875A] hover:bg-[#006C48] disabled:opacity-50 text-white font-bold text-[11px] rounded-lg transition"
                    >
                      <Send size={12} /> {submittingId === r.id ? 'Sending…' : 'Send Response'}
                    </button>
                    <button
                      onClick={() => setOpenReplyId(null)}
                      className="px-3 py-1.5 text-slate-500 font-bold text-[11px] rounded-lg hover:bg-slate-100 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => handleOpenReply(r.id)}
                  className="text-[11px] font-bold text-emerald-700 hover:underline flex items-center gap-1"
                >
                  <MessageSquare size={12} /> Respond to review
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
