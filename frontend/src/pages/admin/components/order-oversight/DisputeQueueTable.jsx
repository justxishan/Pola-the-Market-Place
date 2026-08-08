import React from 'react';
import { Eye } from 'lucide-react';

export default function DisputeQueueTable({ disputes, onView }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
            <th className="p-3.5">Dispute</th>
            <th className="p-3.5">Order</th>
            <th className="p-3.5">Customer</th>
            <th className="p-3.5">Farmer</th>
            <th className="p-3.5">Opened</th>
            <th className="p-3.5">Status</th>
            <th className="p-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
          {disputes.map((d) => (
            <tr key={d.id} className="hover:bg-slate-50/90 transition">
              <td className="p-3.5 font-mono font-bold text-slate-900">{d.id}</td>
              <td className="p-3.5 font-mono text-slate-600">{d.orderId}</td>
              <td className="p-3.5 text-slate-600">{d.customer}</td>
              <td className="p-3.5 text-slate-600">{d.farmer}</td>
              <td className="p-3.5 text-slate-500 text-[11px]">{d.openedDate}</td>
              <td className="p-3.5"><span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${d.status === 'Open' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>{d.status}</span></td>
              <td className="p-3.5 text-right">
                <button onClick={() => onView(d)} className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition" title="View"><Eye size={15} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}