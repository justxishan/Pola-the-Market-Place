import React from 'react';
import { Star } from 'lucide-react';
import { formatLKR, topFarmers } from '../../../../data/adminMockData';

export default function TopFarmersTable() {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3">
        <h3 className="text-base font-bold text-slate-800">Top Performing Farmers</h3>
        <p className="text-xs text-slate-500">Ranked by total sales this period</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider border-y border-slate-100 bg-slate-50/60">
              <th className="px-5 py-2.5">Farmer</th>
              <th className="px-5 py-2.5">Farm</th>
              <th className="px-5 py-2.5">Orders</th>
              <th className="px-5 py-2.5">Rating</th>
              <th className="px-5 py-2.5 text-right">Sales</th>
            </tr>
          </thead>
          <tbody>
            {topFarmers.map((f, idx) => (
              <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                <td className="px-5 py-3 font-semibold text-slate-800">{f.name}</td>
                <td className="px-5 py-3 text-slate-600">{f.farm}</td>
                <td className="px-5 py-3 text-slate-600">{f.orders}</td>
                <td className="px-5 py-3">
                  <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                    <Star size={13} fill="currentColor" /> {f.rating}
                  </span>
                </td>
                <td className="px-5 py-3 text-right font-bold text-slate-800">{formatLKR(f.sales)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
