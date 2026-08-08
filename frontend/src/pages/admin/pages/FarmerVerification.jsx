import React, { useState } from 'react';
import VerificationKpis from '../components/verification/VerificationKpis';
import VerificationQueue from '../components/verification/VerificationQueue';
import FarmerVerificationDrawer from '../components/verification/FarmerVerificationDrawer';
import RejectionReasonModal from '../components/verification/RejectionReasonModal';
import { verificationQueue as initialQueue } from '../../../data/adminVerificationMockData';

export default function FarmerVerification() {
  const [queue, setQueue] = useState(initialQueue);
  const [reviewing, setReviewing] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  const removeFromQueue = (farmer) => setQueue(prev => prev.filter(v => v.id !== farmer.id));

  const handleApprove = (farmer) => {
    removeFromQueue(farmer);
    setReviewing(null);
  };

  const handleConfirmReject = (farmer, reason) => {
    removeFromQueue(farmer);
    setRejecting(null);
    setReviewing(null);
  };

  return (
    <div className="space-y-6">
      <VerificationKpis queue={queue} />

      <VerificationQueue
        queue={queue}
        onReview={setReviewing}
        onQuickApprove={handleApprove}
        onQuickReject={setRejecting}
      />

      {reviewing && (
        <FarmerVerificationDrawer
          farmer={reviewing}
          onClose={() => setReviewing(null)}
          onApprove={handleApprove}
          onReject={(farmer) => setRejecting(farmer)}
        />
      )}

      {rejecting && (
        <RejectionReasonModal
          farmer={rejecting}
          onClose={() => setRejecting(null)}
          onConfirm={handleConfirmReject}
        />
      )}
    </div>
  );
}