
import React from 'react';
import { FileText, ExternalLink } from 'lucide-react';
import { resolveAssetUrl } from '../../../../api/axios';

// Admin Portal Batch 5 — Farmer.verificationDocuments is an array of
// server-relative URL strings (see backend/middlewares/upload.js's
// DOCUMENT_URL_PREFIX), not the mock's {id, type, uploadDate} objects.
// There's no per-document label/type stored anywhere on the model, so this
// derives a display name from the file's position and extension instead of
// inventing metadata that doesn't exist.
const labelFor = (url, index) => {
  const ext = (url.split('.').pop() || '').toUpperCase();
  return `Document ${index + 1}${ext ? ` (${ext})` : ''}`;
};

export default function DocumentViewer({ documents = [] }) {
  if (documents.length === 0) {
    return <p className="text-[11px] text-slate-400 italic">No documents uploaded yet.</p>;
  }

  return (
    <div className="space-y-2">
      {documents.map((docUrl, index) => (
        <div key={docUrl} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-slate-100 text-slate-600">
              <FileText size={14} />
            </span>
            <span className="font-bold text-slate-800 text-xs block">{labelFor(docUrl, index)}</span>
          </div>
          <a
            href={resolveAssetUrl(docUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition"
            title="View document"
          >
            <ExternalLink size={14} />
          </a>
        </div>
      ))}
    </div>
  );
}
