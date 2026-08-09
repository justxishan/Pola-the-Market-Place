import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, PackageX } from 'lucide-react';

const STATUS_STYLES = {
  'Resolved': { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: CheckCircle2 },
  'Under Review': { bg: 'bg-amber-100', text: 'text-amber-700', icon: Clock },
};

export default function IssueHistoryList({ issues = [] }) {
  if (issues.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto">
          <PackageX size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">No Issues Reported</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">You haven't reported any delivery issues yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-100">
        <h3 className="text-sm font-extrabold text-slate-800">Reported Issues</h3>
        <p className="text-xs text-slate-500">History of problems reported during deliveries.</p>
      </div>
      <div className="divide-y divide-slate-100">
        {issues.map((issue) => {
          const style = STATUS_STYLES[issue.status] || STATUS_STYLES['Under Review'];
          const StatusIcon = style.icon;
          return (
            <div key={issue.issueId} className="p-4 flex items-start gap-3 hover:bg-slate-50/80 transition">
              <div className="p-2 rounded-xl bg-rose-100 text-rose-700 mt-0.5">
                <AlertTriangle size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center flex-wrap gap-2">
                  <span className="text-xs font-bold text-slate-800">{issue.type}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{issue.orderId} · {issue.deliveryId}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{issue.description}</p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Reported {new Date(issue.reportedDate).toLocaleDateString('en-LK', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${style.bg} ${style.text}`}>
                <StatusIcon size={11} /> {issue.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
