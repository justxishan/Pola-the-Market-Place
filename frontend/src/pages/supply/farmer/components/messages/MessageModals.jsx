import React from 'react';
import { X, Zap, Sprout } from 'lucide-react';

// Batch 5 (Frontend Wiring Plan) — the "Attach Invoice" modal from the mock
// version had nothing to actually attach (Message.body is plain text only,
// no file/attachment field on the backend model — see backend Batch 6's
// scope), so it's dropped rather than kept as a fake "simulate" button.
// The quick-reply phrases stay as static canned text (no backend needed —
// they just prefill the input, actual sending goes through the real
// endpoint). The product list is now the farmer's real catalog.
export default function MessageModals({ state, setters }) {
  const quickReplies = [
    'Yes, our current batch is freshly harvested and ready for dispatch.',
    'Wholesale price for bulk orders is negotiable — let me know the quantity.',
    'Logistics dispatch can be arranged via Pola Direct Express tomorrow morning.',
    'Payment terms: 50% advance and 50% upon delivery receipt.'
  ];

  return (
    <>
      {/* Quick Replies Modal */}
      {state.showQuickReplies && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Zap size={16} className="text-amber-500" /> Pre-Configured Quick Replies
              </h3>
              <button onClick={() => setters.setShowQuickReplies(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {quickReplies.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setters.setMessageInput(reply);
                    setters.setShowQuickReplies(false);
                  }}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-900 border border-slate-200 transition font-medium"
                >
                  "{reply}"
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Share Product Spec Modal — real catalog, sent as a plain-text
          message summary (see file-level note above). */}
      {state.showProductShareModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Sprout size={16} className="text-emerald-600" /> Share Live Crop Card
              </h3>
              <button onClick={() => setters.setShowProductShareModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2 text-xs max-h-80 overflow-y-auto">
              {state.products.length === 0 ? (
                <p className="text-slate-400 text-center py-4">No products in your catalog yet.</p>
              ) : (
                state.products.map((prod) => (
                  <button
                    key={prod._id}
                    onClick={() => state.handleShareProduct(prod)}
                    className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 transition flex justify-between items-center"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{prod.productName}</p>
                      <p className="text-[11px] text-slate-500">Available: {prod.quantityAvailable} {prod.unit || 'kg'}</p>
                    </div>
                    <span className="font-black text-emerald-800">LKR {prod.unitPrice} / {prod.unit || 'kg'}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
