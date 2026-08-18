import React from 'react';
import { BadgeCheck, XCircle, UserX, UserCheck, UserPlus, Ban, CheckCircle2, Settings, Megaphone, Bell } from 'lucide-react';
import useAuditLog from '../hooks/useAuditLog';

// Batch 10 (Admin Dashboard Home) / step 2. Reuses the same useAuditLog
// hook AuditLogTable already fetches from (GET /api/admin/audit-log) —
// same "don't invent an endpoint" rule Delivery's RecentDeliveryActivityFeed
// applied to notifications. Every event shown is a real AuditLog doc,
// written server-side by the very admin action that caused it (see
// adminService.js's per-batch retrofit).
//
// ACTION_META maps every action code Batches 5-9 actually write (see
// adminService.js's `action: '...'` literals) to a human label + icon —
// anything unrecognized falls back to a generic entry rather than being
// hidden, so a future action code doesn't silently vanish from this feed.
const ACTION_META = {
  APPROVE_FARMER: { label: 'Approved a farmer verification', icon: BadgeCheck, bg: 'bg-emerald-100 text-emerald-700' },
  REJECT_FARMER: { label: 'Rejected a farmer verification', icon: XCircle, bg: 'bg-rose-100 text-rose-700' },
  SUSPEND_USER: { label: 'Suspended a user account', icon: UserX, bg: 'bg-amber-100 text-amber-700' },
  REACTIVATE_USER: { label: 'Reactivated a user account', icon: UserCheck, bg: 'bg-emerald-100 text-emerald-700' },
  CREATE_ADMIN: { label: 'Created a new admin account', icon: UserPlus, bg: 'bg-blue-100 text-blue-700' },
  REMOVE_PRODUCT: { label: 'Removed a product listing', icon: Ban, bg: 'bg-rose-100 text-rose-700' },
  RESOLVE_DISPUTE: { label: 'Resolved a dispute', icon: CheckCircle2, bg: 'bg-emerald-100 text-emerald-700' },
  UPDATE_SETTING: { label: 'Updated a system setting', icon: Settings, bg: 'bg-blue-100 text-blue-700' },
  BROADCAST_NOTIFICATION: { label: 'Sent a platform-wide notification', icon: Megaphone, bg: 'bg-purple-100 text-purple-700' },
};
const DEFAULT_META = { label: 'Performed an admin action', icon: Bell, bg: 'bg-slate-100 text-slate-600' };

const formatTimestamp = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const diffMin = Math.round((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  return date.toISOString().slice(0, 10);
};

export default function RecentActivityFeed() {
  const { logs, loading, error } = useAuditLog();
  const events = logs.slice(0, 5);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Recent Activity</h3>
        <p className="text-xs text-slate-500">Latest actions from the admin audit log</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{error}</div>
      )}

      {loading ? (
        <p className="text-xs text-slate-400 text-center py-4">Loading…</p>
      ) : events.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-4">No admin activity yet.</p>
      ) : (
        <div className="relative pl-4 border-l-2 border-slate-100 space-y-4 my-2">
          {events.map((log) => {
            const { label, icon: Icon, bg } = ACTION_META[log.action] || DEFAULT_META;
            return (
              <div key={log.id} className="relative flex items-start gap-3">
                <span className={`absolute -left-[25px] top-0 p-1 rounded-full ${bg} ring-4 ring-white`}>
                  <Icon size={12} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">{label} — <span className="font-normal text-slate-500">{log.admin}</span></p>
                  <p className="text-[10px] text-slate-400">{formatTimestamp(log.timestamp)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
