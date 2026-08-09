import React from 'react';
import { FileText, Eye, UploadCloud } from 'lucide-react';

export default function LicenseDocumentCard({ profile, onBankChange }) {
  return (
    <div className="space-y-6">
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-base font-extrabold text-slate-800">Bank Account</h3>
          <p className="text-xs text-slate-500">Used for weekly delivery earnings payouts.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <Field label="Bank Name" value={profile.bankAccount.bankName} onChange={(v) => onBankChange('bankName', v)} />
          <Field label="Branch" value={profile.bankAccount.branch} onChange={(v) => onBankChange('branch', v)} />
          <Field label="Account Holder" value={profile.bankAccount.accountHolder} onChange={(v) => onBankChange('accountHolder', v)} />
          <Field label="Account Number" value={profile.bankAccount.accountNumber} onChange={(v) => onBankChange('accountNumber', v)} />
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-800">Identity & Verification Documents</h3>
            <p className="text-xs text-slate-500">Submitted for account verification. Contact admin to update these.</p>
          </div>
          <button className="px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-xl text-xs hover:bg-blue-100 transition flex items-center gap-1.5">
            <UploadCloud size={13} /> Upload New
          </button>
        </div>

        <div className="space-y-2">
          {profile.identityVerificationDocuments.map((doc, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-lg bg-slate-100 text-slate-600">
                  <FileText size={15} />
                </span>
                <span className="text-xs font-semibold text-slate-800">{doc.name}</span>
              </div>
              <button className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition" title="View">
                <Eye size={15} />
              </button>
            </div>
          ))}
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