
import React, { useEffect, useState, useCallback } from 'react';
import VerificationKpis from '../components/verification/verificationKpis';
import VerificationQueue from '../components/verification/VerificationQueue';
import FarmerVerificationDrawer from '../components/verification/FarmerVerificationDrawer';
import RejectionReasonModal from '../components/verification/RejectionReasonModal';
import * as adminApi from '../../../api/admin';

// Admin Portal Batch 5 — Farmer Verification, wired to the real
// GET/PATCH /api/admin/farmers/* endpoints. Same shape as every other
// portal's first real-data batch: load the queue, act on one row, refetch.
export default function FarmerVerification() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [reviewing, setReviewing] = useState(null);
  const [reviewingDetail, setReviewingDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [rejecting, setRejecting] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminApi.getPendingFarmers({ page: 1, limit: 50 });
      setQueue(result.items);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load the verification queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadQueue(); }, [loadQueue]);

  const removeFromQueue = (farmerId) => setQueue((prev) => prev.filter((f) => f._id !== farmerId));

  const openReview = async (farmer) => {
    setReviewing(farmer);
    setReviewingDetail(null);
    setDetailLoading(true);
    try {
      const detail = await adminApi.getFarmerVerificationDetail(farmer._id);
      setReviewingDetail(detail);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to load farmer details.');
      setReviewingDetail(farmer); // fall back to the row data already on hand
    } finally {
      setDetailLoading(false);
    }
  };

  const handleApprove = async (farmer) => {
    setActionError('');
    setActionLoading(true);
    try {
      await adminApi.approveFarmer(farmer._id);
      removeFromQueue(farmer._id);
      setReviewing(null);
      setReviewingDetail(null);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to approve this farmer.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmReject = async (farmer, reason) => {
    setActionError('');
    setActionLoading(true);
    try {
      await adminApi.rejectFarmer(farmer._id, reason);
      removeFromQueue(farmer._id);
      setRejecting(null);
      setReviewing(null);
      setReviewingDetail(null);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to reject this farmer.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {(error || actionError) && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 font-medium">
          {error || actionError}
        </div>
      )}

      <VerificationKpis queue={queue} />

      <VerificationQueue
        queue={queue}
        loading={loading}
        onReview={openReview}
        onQuickApprove={handleApprove}
        onQuickReject={setRejecting}
      />

      {reviewing && (
        <FarmerVerificationDrawer
          farmer={reviewingDetail || reviewing}
          loading={detailLoading}
          onClose={() => { setReviewing(null); setReviewingDetail(null); }}
          onApprove={handleApprove}
          onReject={(farmer) => setRejecting(farmer)}
        />
      )}

      {rejecting && (
        <RejectionReasonModal
          farmer={rejecting}
          loading={actionLoading}
          onClose={() => setRejecting(null)}
          onConfirm={handleConfirmReject}
        />
      )}
    </div>
  );
}
