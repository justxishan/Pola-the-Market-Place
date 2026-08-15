import React, { useState, useEffect } from 'react';
import { AlertCircle, AlertTriangle, ShieldAlert } from 'lucide-react';
import { fetchLowStock } from '../../../../api/inventory';

// Batch 2 (frontend Inventory batch) / plan step 4. The old mock list
// included a "Near Expiry" alert type — there's no backend field or
// endpoint for that (no expiry-tracking concept beyond the product's own
// optional expiryDate, which nothing here aggregates), so it's dropped
// rather than faked. Every alert below is now a real low-stock/out-of-stock
// product.
export default function InventoryAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLowStock()
      .then((products) => setAlerts(products.map((p) => ({
        id: p._id,
        name: p.productName,
        status: p.quantityAvailable === 0 ? 'Out of Stock' : 'Low Stock',
        severity: p.quantityAvailable === 0 ? 'high' : 'medium',
        detail: `${p.quantityAvailable} ${p.unit} remaining • Threshold: ${p.lowStockThreshold} ${p.unit}`
      }))))
      .catch((err) => setError(err.response?.data?.message || 'Could not load inventory warnings'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">Inventory Warnings</h3>
          <p className="text-xs text-slate-500">Stock updates required for direct listings</p>
        </div>
        <span className="p-2 bg-rose-100 text-rose-700 rounded-xl">
          <ShieldAlert size={18} />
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
        ) : alerts.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">All stock levels look healthy.</p>
        ) : (
          alerts.map((a) => (
            <div
              key={a.id}
              className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                a.severity === 'high' ? 'bg-rose-50/60 border-rose-200 text-rose-900' : 'bg-amber-50/60 border-amber-200 text-amber-900'
              }`}
            >
              {a.severity === 'high' ? <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" /> : <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />}
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold">{a.name}</h4>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                    a.severity === 'high' ? 'bg-rose-200 text-rose-800' : 'bg-amber-200 text-amber-800'
                  }`}>
                    {a.status}
                  </span>
                </div>
                <p className="text-[11px] opacity-80 mt-1">{a.detail}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
