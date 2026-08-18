import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { fetchAdminTopFarmers } from '../../../../api/admin';
import { formatLKR } from '../../../../data/adminMockData';

export default function TopFarmersTable() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminTopFarmers()
      .then((data) => { if (!cancelled) setFarmers(data); })
      .catch((err) => { if (!cancelled) setError(err?.response?.data?.message || 'Failed to load top farmers'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 pb-3">
        <h3 className="text-base font-bold text-slate-800">Top Performing Farmers</h3>
        <p className="text-xs text-slate-500">Ranked by total sales</p>
      </div>
      {loading ? (
        <div className="p-5 space-y-2 animate-pulse">{[0, 1, 2].map((i) => <div key={i} className="h-8 bg-slate-100 rounded-lg" />)}</div>
      ) : error ? (
        <div className="p-5 text-sm text-rose-600">{error}</div>
      ) : farmers.length === 0 ? (
        <div className="p-5 text-sm text-slate-400">No delivered orders yet</div>
      ) : (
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
              {farmers.map((f) => (
                <tr key={f.farmerId} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-semibold text-slate-800">{f.name}</td>
                  <td className="px-5 py-3 text-slate-600">{f.farm}</td>
                  <td className="px-5 py-3 text-slate-600">{f.orders}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                      <Star size={13} fill="currentColor" /> {f.rating.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-slate-800">{formatLKR(f.sales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
