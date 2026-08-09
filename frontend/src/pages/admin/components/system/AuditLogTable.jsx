import React, { useMemo, useState } from 'react';
import { Search, User } from 'lucide-react';

export default function AuditLogTable({ logs = [] }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => logs.filter((l) =>
    `${l.admin} ${l.action} ${l.entity}`.toLowerCase().includes(query.toLowerCase())
  ), [logs, query]);

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">Audit Log</h3>
          <p className="text-xs text-slate-500">Every administrative action, most recent first</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search admin, action, entity..."
            className="pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200 w-full sm:w-64"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider border-y border-slate-100 bg-slate-50/60">
              <th className="px-5 py-2.5">Admin</th>
              <th className="px-5 py-2.5">Action</th>
              <th className="px-5 py-2.5">Entity</th>
              <th className="px-5 py-2.5">Timestamp</th>
              <th className="px-5 py-2.5">IP</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                <td className="px-5 py-3">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <User size={12} className="text-slate-400" /> {l.admin}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg font-mono">{l.action}</span>
                </td>
                <td className="px-5 py-3 text-slate-600">{l.entity}</td>
                <td className="px-5 py-3 text-slate-500 text-xs">{new Date(l.timestamp).toLocaleString()}</td>
                <td className="px-5 py-3 text-slate-400 text-xs font-mono">{l.ip}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400 text-xs">No matching log entries.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
