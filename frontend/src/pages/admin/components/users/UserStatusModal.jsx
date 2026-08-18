import React from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';

// Admin Portal Batch 6 — `loading` is new (mirrors RejectionReasonModal's
// Batch 5 addition): the mock version resolved this instantly with local
// state, the real PATCH /api/admin/users/:id/status call can't.
export default function UserStatusModal({ user, loading, onClose, onConfirm }) {
  if (!user) return null;
  const isSuspending = user.status !== 'Suspended';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className={`p-2 rounded-xl ${isSuspending ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">
              {isSuspending ? 'Suspend Account?' : 'Reactivate Account?'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isSuspending
                ? `${user.firstName} ${user.lastName} will lose access to their account immediately.`
                : `${user.firstName} ${user.lastName} will regain full access to their account.`}
            </p>
          </div>
          <button onClick={onClose} disabled={loading} className="text-slate-400 hover:text-slate-600 disabled:opacity-40">
            <X size={18} />
          </button>
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} disabled={loading} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition disabled:opacity-40">
            Cancel
          </button>
          <button
            onClick={() => onConfirm(user)}
            disabled={loading}
            className={`px-4 py-2 text-xs font-bold text-white rounded-xl transition disabled:opacity-40 flex items-center gap-1.5 ${
              isSuspending ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {loading && <Loader2 size={12} className="animate-spin" />}
            {isSuspending ? 'Suspend' : 'Reactivate'}
          </button>
        </div>
      </div>
    </div>
  );
}