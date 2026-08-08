import { useState, useCallback } from 'react';
import { auditLogs as seedLogs } from '../../../data/adminMockData';

// Shared by every admin module: call logAction() after any destructive/administrative
// change (approve, reject, remove, refund, dispute resolve, setting edit) so it shows
// up in System → Audit Log. Currently in-memory; swap for a POST to /admin/audit-logs
// once the AuditLog model exists server-side.
export default function useAuditLog(adminName = 'Dilani Fernando') {
  const [logs, setLogs] = useState(seedLogs);

  const logAction = useCallback((action, entity) => {
    setLogs(prev => [
      { id: `al-${Date.now()}`, admin: adminName, action, entity, timestamp: new Date().toISOString(), ip: '10.22.4.101' },
      ...prev,
    ]);
  }, [adminName]);

  return { logs, logAction };
}