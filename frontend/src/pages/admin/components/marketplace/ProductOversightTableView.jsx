import React from 'react';
import { Eye, Trash2, Flag, RotateCcw } from 'lucide-react';
import { formatLKR } from '../../../../data/adminMockData';

export default function ProductOversightTableView({ products, onRemove, onRestore }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
            <th className="p-3.5">Product</th>
            <th className="p-3.5">Farmer</th>
            <th className="p-3.5">Category</th>
            <th className="p-3.5">Price</th>
            <th className="p-3.5">Status</th>
            <th className="p-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
          {products.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/90 transition">
              <td className="p-3.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900">{p.name}</span>
                  {p.flagged && <Flag size={12} className="text-amber-600" />}
                </div>
              </td>
              <td className="p-3.5 text-slate-600">{p.farmer}</td>
              <td className="p-3.5 text-slate-600">{p.category}</td>
              <td className="p-3.5 font-bold text-slate-800">{formatLKR(p.price)}</td>
              <td className="p-3.5">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${p.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {p.status}
                </span>
              </td>
              <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                {p.status === 'Active' ? (
                  <button onClick={() => onRemove(p)} className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-slate-100 rounded-lg transition" title="Remove"><Trash2 size={15} /></button>
                ) : (
                  <button onClick={() => onRestore(p)} className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition" title="Restore"><RotateCcw size={15} /></button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}