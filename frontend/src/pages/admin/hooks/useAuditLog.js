import { useState, useCallback, useEffect } from 'react';
import * as adminApi from '../../../api/admin';

// Admin Portal Batch 9 Part 2 — wired to the real GET /api/admin/audit-log
// endpoint. Every admin-mutating action across Batches 5-8 now writes its
// own AuditLog entry server-side (see adminService.js's retrofit), so this
// hook no longer needs a client-side logAction() to fake the trail — it
// fetches the real one instead.
//
// `logAction` is kept, now a no-op, purely so the existing call sites in
// MarketplaceHub.jsx and OrderOversightHub.jsx (which call it right after
// awaiting their own real mutation) don't need to change: the audit entry
// those calls used to fabricate locally is now written for real, server-side,
// by the very mutation they're already awaiting.
//
// The API returns Mongo docs with actorUserId populated ({ firstName,
// lastName, email }) and no `ip` field (not captured in this MVP) —
// normalize here into the { id, admin, action, entity, timestamp, ip }
// shape AuditLogTable was already built against, so that component doesn't
// need to change.
const normalize = (log) => ({
  id: log._id,
  admin: log.actorUserId ? `${log.actorUserId.firstName} ${log.actorUserId.lastName}` : 'Unknown',
  action: log.action,
  entity: log.targetType ? `${log.targetType}${log.targetId ? ` #${log.targetId}` : ''}` : '—',
  timestamp: log.createdAt,
  ip: '—',
});

export default function useAuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminApi.getAuditLog({ limit: 50 });
      setLogs(result.items.map(normalize));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load the audit log.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refetch(); }, [refetch]);

  const logAction = useCallback(() => {}, []);

  return { logs, loading, error, refetch, logAction };
}
