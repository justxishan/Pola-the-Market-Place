// src/components/farm/FarmVerificationBanner.jsx
import React, { useState, useEffect } from 'react';
import { FileCheck, ShieldCheck, ShieldX, Clock } from 'lucide-react';
import { fetchVerificationStatus } from '../../../../../api/farmer';

// Batch 3 (Frontend Wiring Plan) note carried over: this component still
// renders inside FarmHub.jsx's mock multi-farm dashboard (useFarmLogic.js's
// local `farms` array), and `percentage` has no backing field on the real
// single-farmer model — that part is intentionally left as-is (see Batch 3's
// note on this file). The verification-document upload flow itself lives in
// CompleteFarmerProfile.jsx, which is backed by models/Farmer.js.
//
// Batch 4 (Frontend Wiring Plan) — this file's actual scope: replace the
// hardcoded "Level 3 Seller" status with the real verificationStatus from
// GET /api/farmers/verification-status. The backend doesn't expose a
// rejection-reason field yet (no Admin approve/reject backend exists — see
// backend Batch 5's note), so there's nothing to surface for that case
// beyond the Rejected status itself.
const STATUS_CONFIG = {
  Approved: {
    label: 'Verified',
    icon: ShieldCheck,
    badgeClass: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    description:
      'Your farm is fully verified. You have unlocked higher trade limits, priority placement in the centralized digital catalog, and automatic route dispatching to Dambulla DEC.',
  },
  Pending: {
    label: 'Verification Pending',
    icon: Clock,
    badgeClass: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    description:
      'Your documents are under review by the Dambulla Market Trust Authority. This usually takes a few business days.',
  },
  Rejected: {
    label: 'Verification Rejected',
    icon: ShieldX,
    badgeClass: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    description:
      'Your verification was rejected. Please review your submitted documents in your profile and resubmit.',
  },
};

export const FarmVerificationBanner = ({ percentage }) => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    fetchVerificationStatus()
      .then((data) => setStatus(data))
      .catch((err) => {
        setLoadError(err.response?.data?.message || 'Could not load verification status');
      })
      .finally(() => setLoading(false));
  }, []);

  const config = STATUS_CONFIG[status?.verificationStatus] || STATUS_CONFIG.Pending;
  const StatusIcon = config.icon;

  return (
    <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-5 backdrop-blur-md">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl mt-1 md:mt-0">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 flex items-center gap-2">
              Dambulla Market Trust & Verification Status
              {!loading && (
                <span className={`text-xs px-2 py-0.5 rounded-full border flex items-center gap-1 ${config.badgeClass}`}>
                  <StatusIcon className="w-3 h-3" /> {config.label}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              {loading
                ? 'Checking your verification status…'
                : loadError
                ? loadError
                : config.description}
            </p>
            {!loading && !loadError && status?.verificationDocuments && (
              <p className="text-[11px] text-slate-500 mt-1">
                {status.verificationDocuments.length} document{status.verificationDocuments.length === 1 ? '' : 's'} on file
              </p>
            )}
          </div>
        </div>
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="flex justify-between text-xs text-slate-300 font-medium mb-1.5">
            <span>Profile Completion</span>
            <span className="text-emerald-400 font-mono">{percentage}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
