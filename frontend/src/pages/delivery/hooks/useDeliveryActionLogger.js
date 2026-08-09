import { useState, useCallback } from 'react';
import { recentActivity as seedActivity } from '../../../data/deliveryMockData';

// Shared by every delivery module: call logAction() after any status-changing
// action (accept, reject, pick up, confirm delivered, report an issue, update
// a route stop) so it shows up in Recent Activity / History. Currently
// in-memory; swap for a POST to /delivery/activity-log once that endpoint
// exists server-side.
export default function useDeliveryActionLogger(partnerName = 'Kasun Rathnayake') {
  const [logs, setLogs] = useState(seedActivity);

  const logAction = useCallback((action, entity) => {
    setLogs((prev) => [
      { id: `da-${Date.now()}`, partner: partnerName, action, entity, timestamp: new Date().toISOString() },
      ...prev,
    ]);
  }, [partnerName]);

  return { logs, logAction };
}