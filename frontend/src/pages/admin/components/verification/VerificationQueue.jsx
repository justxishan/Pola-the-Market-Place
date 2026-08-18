
import React from 'react';
import { Eye, CheckCircle2, XCircle, BadgeCheck, FileText, Loader2 } from 'lucide-react';

// Admin Portal Batch 5 — wired to the real Farmer documents returned by
// GET /api/admin/farmers/pending (populated `userId`, real `farmAddress`/
// `createdAt` fields instead of the mock's `farmerName`/`location`/
// `submittedDate`).
const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const farmerFullName = (farmer) => {
  const user = farmer.userId;
  if (!user) return 'Unknown farmer';
  return `${user.firstName} ${user.lastName}`.trim();
};

export default function VerificationQueue({ queue, loading, onReview, onQuickApprove, onQuickReject }) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <Loader2 size={28} className="animate-spin mx-auto text-slate-400" />
        <p className="text-xs text-slate-400">Loading verification queue…</p>
      </div>
    );
  }

  if (queue.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto">
          <BadgeCheck size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">Queue Clear</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">No farmer verifications are waiting on review.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
              <th className="p-3.5">Farmer</th>
              <th className="p-3.5">Farm</th>
              <th className="p-3.5">Location</th>
              <th className="p-3.5">Documents</th>
              <th className="p-3.5">Submitted</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {queue.map((farmer) => {
              const name = farmerFullName(farmer);
              return (
                <tr key={farmer._id} className="hover:bg-slate-50/90 transition">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1A1A2E&color=fff`}
                        alt={name}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <span className="font-bold text-slate-900 text-sm block">{name}</span>
                        <span className="text-[11px] text-slate-400">{farmer.userId?.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className="font-bold text-slate-800 block">{farmer.farmName || 'Unnamed farm'}</span>
                    <span className="text-[11px] text-slate-500">{farmer.farmingType || '—'}</span>
                  </td>
                  <td className="p-3.5 text-slate-600">{farmer.farmAddress || '—'}</td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 text-slate-600 font-bold">
                      <FileText size={12} /> {(farmer.verificationDocuments || []).length} files
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-500 text-[11px]">{formatDate(farmer.createdAt)}</td>
                  <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                    <button onClick={() => onReview(farmer)} className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition" title="Review">
                      <Eye size={15} />
                    </button>
                    <button onClick={() => onQuickApprove(farmer)} className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition" title="Quick Approve">
                      <CheckCircle2 size={15} />
                    </button>
                    <button onClick={() => onQuickReject(farmer)} className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-slate-100 rounded-lg transition" title="Quick Reject">
                      <XCircle size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
