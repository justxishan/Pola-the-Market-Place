import React from 'react';
import { Send, Users2 } from 'lucide-react';

export default function NotificationHistoryTable({ notifications = [], onSendNew }) {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-800">Notification History</h3>
          <p className="text-xs text-slate-500">Broadcasts sent to platform users</p>
        </div>
        <button
          onClick={onSendNew}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#1A1A2E] hover:bg-slate-800 transition"
        >
          <Send size={14} /> Send Notification
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider border-y border-slate-100 bg-slate-50/60">
              <th className="px-5 py-2.5">Title</th>
              <th className="px-5 py-2.5">Segment</th>
              <th className="px-5 py-2.5">Recipients</th>
              <th className="px-5 py-2.5">Sent</th>
            </tr>
          </thead>
          <tbody>
            {notifications.map((n) => (
              <tr key={n.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                <td className="px-5 py-3 font-semibold text-slate-800">{n.title}</td>
                <td className="px-5 py-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-lg">
                    <Users2 size={12} /> {n.segment}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-600">{n.recipients.toLocaleString()}</td>
                <td className="px-5 py-3 text-slate-600">{n.sentDate}</td>
              </tr>
            ))}
            {notifications.length === 0 && (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-400 text-xs">No notifications sent yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
