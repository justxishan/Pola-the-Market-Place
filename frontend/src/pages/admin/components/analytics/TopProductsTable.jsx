import React, { useEffect, useState } from 'react';
import { fetchAdminTopProducts } from '../../../../api/admin';
import { formatLKR } from '../../../../data/adminMockData';

export default function TopProductsTable() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminTopProducts()
      .then((data) => { if (!cancelled) setProducts(data); })
      .catch((err) => { if (!cancelled) setError(err?.response?.data?.message || 'Failed to load top products'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3">
        <h3 className="text-base font-bold text-slate-800">Best-Selling Products</h3>
        <p className="text-xs text-slate-500">Ranked by revenue</p>
      </div>
      {loading ? (
        <div className="p-5 space-y-2 animate-pulse">{[0, 1, 2].map((i) => <div key={i} className="h-8 bg-slate-100 rounded-lg" />)}</div>
      ) : error ? (
        <div className="p-5 text-sm text-rose-600">{error}</div>
      ) : products.length === 0 ? (
        <div className="p-5 text-sm text-slate-400">No delivered orders yet</div>
      ) : (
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
              {products.map((p) => (
                <tr key={p.productId} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-semibold text-slate-800">{p.name}</td>
                  <td className="px-5 py-3 text-slate-600">{p.unitsSold.toLocaleString()}</td>
                  <td className="px-5 py-3 text-right font-bold text-slate-800">{formatLKR(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
