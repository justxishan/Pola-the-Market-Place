import React, { useEffect, useState } from 'react';
import { BadgeCheck, FileWarning, ChevronRight } from 'lucide-react';
import { getPendingFarmers, listDisputes } from '../../../api/admin';

// Batch 10 (Admin Dashboard Home) / step 2. The mock version had a third
// row, "Refund Requests" — dropped here, not faked: per Dispute.js's ADR
// a refund is the OUTCOME of resolving a dispute, not a separate pending-
// approval queue an admin works through, so there's nothing real to count
// for it. Same reasoning PlatformKpiOverview applied to its own refunds
// card (there it's still shown, just relabeled "Refunds Granted" since a
// completed-count is meaningful; here, on a queue-of-things-to-action
// widget, a queue that can never contain anything doesn't belong).
//
// "Open Disputes" counts both 'Open' and 'UnderReview' — both still need
// admin attention, only 'Resolved'/'Rejected' are done. There's no count-
// only endpoint for either queue, so both fetches use the smallest useful
// page (limit: 1 for the paginated total; disputes needs the page of
// items instead, since filtering by status needs its own request).
export default function PendingApprovalsWidget({ onNavigate }) {
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getPendingFarmers({ limit: 1 }),
      listDisputes({ status: 'Open', limit: 1 }),
      listDisputes({ status: 'UnderReview', limit: 1 }),
    ])
      .then(([farmers, open, underReview]) => {
        if (cancelled) return;
        setCounts({ verifications: farmers.total, disputes: open.total + underReview.total });
      })
      .catch((err) => { if (!cancelled) setError(err.response?.data?.message || 'Could not load pending approvals'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const queues = counts ? [
    { id: 'verification', label: 'Farmer Verifications', count: counts.verifications, icon: BadgeCheck, color: 'text-emerald-700 bg-emerald-100' },
    { id: 'orders', label: 'Open Disputes', count: counts.disputes, icon: FileWarning, color: 'text-rose-700 bg-rose-100' },
  ] : [];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Pending Approvals</h3>
        <p className="text-xs text-slate-500">Queues awaiting admin action</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{error}</div>
      )}

      {loading ? (
        <div className="space-y-2.5">
          {[0, 1].map((i) => <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-2.5">
          {queues.map((q) => {
            const Icon = q.icon;
            return (
              <button
                key={q.id}
                onClick={() => onNavigate && onNavigate(q.id)}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition"
              >
                <div className="flex items-center gap-3">
                  <span className={`p-2 rounded-lg ${q.color}`}>
                    <Icon size={15} />
                  </span>
                  <span className="text-xs font-semibold text-slate-800">{q.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">{q.count}</span>
                  <ChevronRight size={14} className="text-slate-400" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
