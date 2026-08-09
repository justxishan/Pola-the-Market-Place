import React from 'react';
import { Eye, CheckCircle2, XCircle } from 'lucide-react';
import { formatLKR } from '../../../../data/adminMockData';

const badge = { Pending: 'bg-amber-100 text-amber-800', Approved: 'bg-emerald-100 text-emerald-800', Denied: 'bg-rose-100 text-rose-800' };

export default function RefundQueueTable({ refunds, onView, onApprove, onDeny }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
            <th className="p-3.5">Refund</th>
            <th className="p-3.5">Order</th>
            <th className="p-3.5">Customer</th>
            <th className="p-3.5">Reason</th>
            <th className="p-3.5">Amount</th>
            <th className="p-3.5">Status</th>
            <th className="p-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
          {refunds.map((r) => (
            <tr key={r.id} className="hover:bg-slate-50/90 transition">
              <td className="p-3.5 font-mono font-bold text-slate-900">{r.id}</td>
              <td className="p-3.5 font-mono text-slate-600">{r.orderId}</td>
              <td className="p-3.5 text-slate-600">{r.customer}</td>
              <td className="p-3.5 text-slate-600">{r.reason}</td>
              <td className="p-3.5 font-bold text-slate-800">{formatLKR(r.amount)}</td>
              <td className="p-3.5"><span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${badge[r.status]}`}>{r.status}</span></td>
              <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                <button onClick={() => onView(r)} className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition" title="View"><Eye size={15} /></button>
                {r.status === 'Pending' && (
                  <>
                    <button onClick={() => onApprove(r)} className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition" title="Approve"><CheckCircle2 size={15} /></button>
                    <button onClick={() => onDeny(r)} className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-slate-100 rounded-lg transition" title="Deny"><XCircle size={15} /></button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}