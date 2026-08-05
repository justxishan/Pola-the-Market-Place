import React from 'react';
import { X, Zap, Sprout, FileText, Check } from 'lucide-react';

export default function MessageModals({ state, setters }) {
  const quickReplies = [
    'Yes, our Samba Rice batch is freshly harvested and ready for dispatch.',
    'Wholesale price for bulk orders over 500kg is negotiable.',
    'Logistics dispatch can be arranged via Pola Direct Express tomorrow morning.',
    'Payment terms: 50% advance and 50% upon delivery receipt.'
  ];

  const productsToShare = [
    { id: '1', name: 'Organic Red Onions', price: 320, stock: '400 kg' },
    { id: '2', name: 'Samba Paddy Rice', price: 240, stock: '1,500 kg' },
    { id: '3', name: 'Nuwara Eliya Carrots', price: 280, stock: '200 kg' }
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

      {/* Share Product Spec Modal */}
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
            <div className="space-y-2 text-xs">
              {productsToShare.map((prod) => (
                <button
                  key={prod.id}
                  onClick={() => {
                    state.handleSendMessage(`Attached product offer details for ${prod.name}`, prod);
                    setters.setShowProductShareModal(false);
                  }}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 transition flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-slate-800">{prod.name}</p>
                    <p className="text-[11px] text-slate-500">Available: {prod.stock}</p>
                  </div>
                  <span className="font-black text-emerald-800">LKR {prod.price} / kg</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Attachment Modal */}
      {state.showAttachmentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <FileText size={16} className="text-blue-600" /> Attach Trade Documents
              </h3>
              <button onClick={() => setters.setShowAttachmentModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-2 text-xs text-slate-500">
              <p className="font-bold text-slate-700">Drag & drop harvest dispatch receipts or invoice PDFs</p>
              <button
                onClick={() => {
                  state.handleSendMessage('Sent attached harvest dispatch receipt PDF.');
                  setters.setShowAttachmentModal(false);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition"
              >
                Simulate Attach Invoice PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}