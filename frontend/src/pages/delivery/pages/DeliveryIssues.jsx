import React, { useState, useEffect, useCallback } from 'react';
import { PlusCircle } from 'lucide-react';
import IssueKpis from '../components/issues/IssueKpis';
import IssueHistoryList from '../components/issues/IssueHistoryList';
import ReportIssueModal from '../components/issues/ReportIssueModal';
import { issueTypes } from '../../../data/deliveryMockData';
import { getAssignedDeliveries, getMyIssues, reportIssue } from '../../../api/delivery';
import { toDeliveryUiShape } from './AssignedDeliveries';
import useDeliveryActionLogger from '../hooks/useDeliveryActionLogger';

// Delivery Portal Batch 2 (In-Transit Execution — Issues).
//
// `issueTypes` stays a mock-only import — it's a plain category list with
// no backing entity (see the comment above it in deliveryMockData.js), not
// something the backend needs to serve. Everything else here is real:
// the "Related Delivery" dropdown reuses AssignedDeliveries.jsx's
// toDeliveryUiShape() on the same GET /api/delivery/assigned data (exactly
// the reuse that Batch 1 exported it for), and issue history comes from
// GET /api/delivery/issues (added in this batch to make that possible).
//
// The backend's DeliveryIssue.status is 'Open'/'Resolved' — mapped to
// 'Under Review'/'Resolved' here since that's the vocabulary
// IssueKpis/IssueHistoryList already render.
function toIssueUiShape(issue) {
  return {
    issueId: issue._id,
    deliveryId: issue.orderId,
    orderId: `#${String(issue.orderId).slice(-6).toUpperCase()}`,
    type: issue.type,
    description: issue.description,
    status: issue.status === 'Resolved' ? 'Resolved' : 'Under Review',
    reportedDate: issue.createdAt
  };
}

export default function DeliveryIssues() {
  const [issues, setIssues] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const { logAction } = useDeliveryActionLogger();

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([getMyIssues(), getAssignedDeliveries()])
      .then(([issueList, assigned]) => {
        const assignedItems = Array.isArray(assigned) ? assigned : assigned.items || [];
        setIssues((Array.isArray(issueList) ? issueList : []).map(toIssueUiShape));
        setDeliveries(assignedItems.map(toDeliveryUiShape));
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load issues'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const handleSubmitIssue = async ({ deliveryId, orderId, type, description }) => {
    setSubmitError('');
    try {
      await reportIssue(deliveryId, { type, description });
      logAction('Reported Issue', `${type} on ${orderId}`);
      setShowModal(false);
      load(); // refetch — a blocking issue also moves the order out of the active queue
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Could not submit this report');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">Report Delivery Issues</h2>
          <p className="text-xs text-slate-500">Flag problems encountered during a delivery for dispatch to review.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition shadow-sm"
        >
          <PlusCircle size={15} /> Report Issue
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{error}</div>
      )}

      <IssueKpis issues={issues} />

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center text-slate-400 text-xs">
          Loading issues…
        </div>
      ) : (
        <IssueHistoryList issues={issues} />
      )}

      {showModal && (
        <ReportIssueModal
          deliveries={deliveries}
          issueTypes={issueTypes}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmitIssue}
        />
      )}

      {submitError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{submitError}</div>
      )}
    </div>
  );
}
