import React from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const badge = { Live: 'bg-emerald-100 text-emerald-800', Scheduled: 'bg-blue-100 text-blue-800' };

export default function AdCampaignTableView({ ads, onAdd, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-800">Advertisements</h3>
        <button onClick={onAdd} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1A2E] text-white text-xs font-bold hover:bg-slate-800 transition">
          <Plus size={14} /> Add Campaign
        </button>
      </div>
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
            <th className="p-3.5">Title</th>
            <th className="p-3.5">Placement</th>
            <th className="p-3.5">Period</th>
            <th className="p-3.5">Status</th>
            <th className="p-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
          {ads.map((a) => (
            <tr key={a.id} className="hover:bg-slate-50/90 transition">
              <td className="p-3.5 font-bold text-slate-900">{a.title}</td>
              <td className="p-3.5 text-slate-600">{a.placement}</td>
              <td className="p-3.5 text-slate-600 text-[11px]">{a.startDate} → {a.endDate}</td>
              <td className="p-3.5"><span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${badge[a.status]}`}>{a.status}</span></td>
              <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                <button onClick={() => onEdit(a)} className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition" title="Edit"><Pencil size={15} /></button>
                <button onClick={() => onDelete(a)} className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-slate-100 rounded-lg transition" title="Delete"><Trash2 size={15} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}