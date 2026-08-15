
import React, { useState, useEffect } from 'react';
import { Award, Package } from 'lucide-react';
import { fetchProductAnalytics } from '../../../../api/analytics';

const formatLKR = (n) => `LKR ${Number(n || 0).toLocaleString()}`;

// Batch 6 (Frontend Wiring Plan) — wired to GET /farmers/analytics/products
// (backend Batch 7), using topByRevenue. Dropped from the old mock:
// `category` (OrderItem/product-analytics response has no category field —
// only productId/productName/unitsSold/revenue), `stock` (would need a
// separate products fetch this component doesn't do), and the emoji
// per-product image (no image field on the response). Units sold is now
// shown as a plain count since the backend doesn't know the product's unit
// label at this aggregation layer.
export default function TopSellingProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProductAnalytics({ limit: 5 })
      .then((result) => setProducts(result.topByRevenue || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load top products'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">Top Selling Products</h3>
          <p className="text-xs text-slate-500">Highest revenue generated from delivered orders</p>
        </div>
        <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
          <Award size={18} />
        </span>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          <p className="text-xs text-slate-400 text-center py-4">Loading…</p>
        ) : products.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">No delivered sales yet.</p>
        ) : (
          products.map((p, idx) => (
            <div key={p.productId} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <Package size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-800">{p.productName}</h4>
                    {idx === 0 && (
                      <span className="bg-amber-100 text-amber-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md">
                        BESTSELLER
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">{p.unitsSold} units sold</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-black text-emerald-800">{formatLKR(p.revenue)}</p>
                <p className="text-[10px] text-slate-400 font-medium">Revenue</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
