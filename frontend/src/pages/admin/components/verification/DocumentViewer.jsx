import React from 'react';
import { FileText, ExternalLink } from 'lucide-react';

export default function DocumentViewer({ documents = [] }) {
  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <div key={doc.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-slate-100 text-slate-600">
              <FileText size={14} />
            </span>
            <div>
              <span className="font-bold text-slate-800 text-xs block">{doc.type}</span>
              <span className="text-[10px] text-slate-400">Uploaded {doc.uploadDate}</span>
            </div>
          </div>
          <button className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition" title="View document">
            <ExternalLink size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}