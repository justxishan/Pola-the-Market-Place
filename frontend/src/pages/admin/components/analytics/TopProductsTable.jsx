import React from 'react';
import { formatLKR, topProducts } from '../../../../data/adminMockData';

export default function TopProductsTable() {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3">
        <h3 className="text-base font-bold text-slate-800">Best-Selling Products</h3>
        <p className="text-xs text-slate-500">Ranked by revenue this period</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider border-y border-slate-100 bg-slate-50/60">
              <th className="px-5 py-2.5">Product</th>
              <th className="px-5 py-2.5">Units Sold</th>
              <th className="px-5 py-2.5 text-right">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {topProducts.map((p, idx) => (
              <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                <td className="px-5 py-3 font-semibold text-slate-800">{p.name}</td>
                <td className="px-5 py-3 text-slate-600">{p.unitsSold.toLocaleString()}</td>
                <td className="px-5 py-3 text-right font-bold text-slate-800">{formatLKR(p.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
