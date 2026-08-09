import React, { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import IssueKpis from '../components/issues/IssueKpis';
import IssueHistoryList from '../components/issues/IssueHistoryList';
import ReportIssueModal from '../components/issues/ReportIssueModal';
import { issueReports as seedIssues, issueTypes, deliveries } from '../../../data/deliveryMockData';
import useDeliveryActionLogger from '../hooks/useDeliveryActionLogger';

export default function DeliveryIssues() {
  const [issues, setIssues] = useState(seedIssues);
  const [showModal, setShowModal] = useState(false);
  const { logAction } = useDeliveryActionLogger();

  const handleSubmitIssue = ({ deliveryId, orderId, type, description }) => {
    const newIssue = {
      issueId: `ISS-${Math.floor(Math.random() * 900) + 600}`,
      deliveryId,
      orderId,
      type,
      description,
      status: 'Under Review',
      reportedDate: new Date().toISOString().slice(0, 10),
    };
    setIssues((prev) => [newIssue, ...prev]);
    logAction('Reported Issue', `${type} on ${orderId}`);
    setShowModal(false);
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

      <IssueKpis issues={issues} />

      <IssueHistoryList issues={issues} />

      {showModal && (
        <ReportIssueModal
          deliveries={deliveries}
          issueTypes={issueTypes}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmitIssue}
        />
      )}
    </div>
  );
}
