import React, { useState, useRef } from 'react';
import { FileText, Eye, UploadCloud, Loader2 } from 'lucide-react';
import { uploadLicenseDocument } from '../../../../api/delivery';

// Batch 3. DeliveryPartner.identityVerificationDocuments (models/DeliveryPartner.js)
// is just an array of URL strings — there's no docType/name field on the
// model, matching Farmer.verificationDocuments' exact shape. The mock data
// this replaced used `{ name: 'Driving License.pdf' }` objects, which the
// real backend has no equivalent for — each document below shows the
// filename extracted from its stored URL instead of a fabricated label.
export default function LicenseDocumentCard({ profile, onBankChange, onDocumentUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const partner = await uploadLicenseDocument(file);
      onDocumentUploaded?.(partner);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const documents = profile.identityVerificationDocuments || [];

  return (
    <div className="space-y-6">
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-base font-extrabold text-slate-800">Bank Account</h3>
          <p className="text-xs text-slate-500">Used for weekly delivery earnings payouts.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <Field label="Bank Name" value={profile.bankAccount?.bankName} onChange={(v) => onBankChange('bankName', v)} />
          <Field label="Branch" value={profile.bankAccount?.branch} onChange={(v) => onBankChange('branch', v)} />
          <Field label="Account Holder" value={profile.bankAccount?.accountHolder} onChange={(v) => onBankChange('accountHolder', v)} />
          <Field label="Account Number" value={profile.bankAccount?.accountNumber} onChange={(v) => onBankChange('accountNumber', v)} />
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-800">Identity & Verification Documents</h3>
            <p className="text-xs text-slate-500">Submitted for account verification. Contact admin to update these.</p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-xl text-xs hover:bg-blue-100 transition flex items-center gap-1.5 disabled:opacity-60"
          >
            {uploading ? <Loader2 size={13} className="animate-spin" /> : <UploadCloud size={13} />}
            {uploading ? 'Uploading...' : 'Upload New'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            onChange={handleFileSelected}
            className="hidden"
          />
        </div>

        {error && <p className="text-[11px] text-rose-600 font-semibold">{error}</p>}

        <div className="space-y-2">
          {documents.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-6">No documents uploaded yet.</p>
          )}
          {documents.map((docUrl, i) => {
            const filename = docUrl.split('/').pop();
            return (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition">
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-lg bg-slate-100 text-slate-600">
                    <FileText size={15} />
                  </span>
                  <span className="text-xs font-semibold text-slate-800">{filename}</span>
                </div>
                <a
                  href={docUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition"
                  title="View"
                >
                  <Eye size={15} />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="font-bold text-slate-700 block mb-1">{label}</label>
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
      />
    </div>
  );
}
