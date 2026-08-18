
import React from 'react';
import { X, User, MapPin, Calendar, Sprout, Loader2 } from 'lucide-react';
import DocumentViewer from './DocumentViewer';

const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

// Admin Portal Batch 5 — reads the real Farmer shape (populated `userId`
// for name, `farmAddress`/`farmingType`/`createdAt`/`verificationDocuments`
// instead of the mock's flattened `farmerName`/`location`/`submittedDate`/
// `documents`). `loading` covers the brief window while
// GET /api/admin/farmers/:id is in flight after clicking "Review".
export default function FarmerVerificationDrawer({ farmer, loading, onClose, onApprove, onReject }) {
  if (!farmer) return null;

  const name = farmer.userId ? `${farmer.userId.firstName} ${farmer.userId.lastName}`.trim() : 'Unknown farmer';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">

        <div className="bg-[#1A1A2E] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=DC2626&color=fff`}
              alt={name}
              className="w-14 h-14 rounded-full border-2 border-red-400 object-cover"
            />
            <div>
              <h3 className="text-lg font-extrabold">{name}</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white uppercase">
                {farmer.verificationStatus}
              </span>
              <p className="text-xs text-slate-300/80 mt-0.5">{farmer.farmName || 'Unnamed farm'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition">
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 size={28} className="animate-spin text-slate-300" />
          </div>
        ) : (
          <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <User size={16} className="text-slate-600" /> Application Details
              </h4>
              <div className="grid grid-cols-2 gap-3 text-slate-600">
                <Field label="Location" value={farmer.farmAddress || '—'} icon={MapPin} />
                <Field label="Farming Type" value={farmer.farmingType || '—'} icon={Sprout} />
                <Field label="Submitted" value={formatDate(farmer.createdAt)} icon={Calendar} />
                <Field label="Email" value={farmer.userId?.email || '—'} icon={User} />
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="font-extrabold text-slate-800 text-sm">Submitted Documents</h4>
              <DocumentViewer documents={farmer.verificationDocuments} />
            </div>
          </div>
        )}

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between gap-2">
          <button
            onClick={() => onReject(farmer)}
            disabled={loading}
            className="px-5 py-2 font-bold rounded-xl text-xs bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Reject
          </button>
          <button
            onClick={() => onApprove(farmer)}
            disabled={loading}
            className="px-5 py-2 font-bold rounded-xl text-xs bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Approve Farmer
          </button>
        </div>

      </div>
    </div>
  );
}

function Field({ label, value, icon: Icon }) {
  return (
    <div>
      <span className="text-[10px] text-slate-400 font-bold uppercase block">{label}</span>
      <span className="font-bold text-slate-800 flex items-center gap-1">
        {Icon && <Icon size={12} className="text-slate-500" />} {value}
      </span>
    </div>
  );
}
