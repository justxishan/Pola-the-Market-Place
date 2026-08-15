import React, { useState, useEffect } from 'react';
import { Plus, Minus, History } from 'lucide-react';
import { adjustStock, fetchInventoryLogs } from '../../../../../api/inventory';

const REASON_LABELS = {
  manual: 'Manual Adjustment',
  order: 'Order Fulfillment',
  cancellation: 'Cancellation Restock',
  spoilage: 'Spoilage Adjustment'
};

// A backend log's productId is populated ({ productName, unit }) when it
// comes from GET /inventory/logs, but the `log` returned inline from
// adjustStock's response is a raw ObjectId — pass the crop's name from
// local state as a fallback for that case instead of showing nothing.
const toLogRow = (log, fallbackName) => ({
  id: log._id,
  crop: log.productId?.productName || fallbackName || 'Unknown crop',
  change: `${log.change > 0 ? '+' : ''}${log.change} kg`,
  isPositive: log.change >= 0,
  type: REASON_LABELS[log.reason] || log.reason,
  date: new Date(log.createdAt).toLocaleString()
});

const statusFor = (quantity, threshold) => (
  quantity === 0 ? 'Out of Stock' : quantity <= (threshold ?? 10) ? 'Low Stock' : 'Available'
);

export default function InventorySyncLedger({ products, setProducts }) {
  const [auditLogs, setAuditLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [logsError, setLogsError] = useState('');
  const [adjustingId, setAdjustingId] = useState(null);
  const [adjustError, setAdjustError] = useState('');

  useEffect(() => {
    fetchInventoryLogs()
      .then((result) => setAuditLogs(result.items.map((log) => toLogRow(log))))
      .catch((err) => setLogsError(err.response?.data?.message || 'Could not load the inventory audit trail'))
      .finally(() => setLogsLoading(false));
  }, []);

  // Batch 2 (frontend Inventory batch) / plan step 2: no more client-side
  // Math.max(0, p.quantityKg + delta) — the backend is the source of truth
  // for the resulting quantity (it also rejects a delta that would go
  // negative with a 400, which this now surfaces instead of silently
  // clamping to 0 on the client).
  const handleQuickAdjust = (id, delta) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setAdjustError('');
    setAdjustingId(id);

    adjustStock(id, { delta })
      .then(({ product: updated, log }) => {
        setProducts((prev) => prev.map((p) => (
          p.id === id
            ? { ...p, quantityKg: updated.quantityAvailable, status: statusFor(updated.quantityAvailable, updated.lowStockThreshold) }
            : p
        )));
        setAuditLogs((prev) => [toLogRow(log, product.name), ...prev]);
      })
      .catch((err) => {
        setAdjustError(err.response?.data?.message || 'Failed to adjust stock');
      })
      .finally(() => setAdjustingId(null));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Direct Inventory Adjustments</h3>
          <p className="text-xs text-slate-500">Quickly adjust live stock quantities for direct listing sync.</p>
        </div>

        {adjustError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
            {adjustError}
          </div>
        )}

        <div className="divide-y divide-slate-100 text-xs">
          {products.length === 0 && (
            <p className="py-6 text-center text-slate-400">No crops yet — add one from the Catalog tab first.</p>
          )}
          {products.map((p) => (
            <div key={p.id} className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="font-bold text-slate-800 text-sm">{p.name}</span>
                <span className="block text-[11px] text-slate-400">Current Stock: <strong className="text-slate-700">{p.quantityKg} kg</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={adjustingId === p.id}
                  onClick={() => handleQuickAdjust(p.id, -50)}
                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 flex items-center gap-1 transition disabled:opacity-50"
                >
                  <Minus size={12} /> 50kg
                </button>
                <button
                  disabled={adjustingId === p.id}
                  onClick={() => handleQuickAdjust(p.id, 50)}
                  className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-lg border border-emerald-200 flex items-center gap-1 transition disabled:opacity-50"
                >
                  <Plus size={12} /> 50kg
                </button>
                <button
                  disabled={adjustingId === p.id}
                  onClick={() => handleQuickAdjust(p.id, 200)}
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-1 transition disabled:opacity-50"
                >
                  <Plus size={12} /> 200kg
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <History size={18} className="text-slate-500" />
          <h3 className="text-base font-bold text-slate-800">Inventory Sync Audit Ledger</h3>
        </div>

        {logsError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
            {logsError}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                <th className="p-3">Crop Name</th>
                <th className="p-3">Adjustment</th>
                <th className="p-3">Event Type</th>
                <th className="p-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {logsLoading ? (
                <tr><td colSpan={4} className="p-6 text-center text-slate-400">Loading audit trail…</td></tr>
              ) : auditLogs.length === 0 ? (
                <tr><td colSpan={4} className="p-6 text-center text-slate-400">No stock changes recorded yet.</td></tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-800">{log.crop}</td>
                    <td className={`p-3 font-extrabold ${log.isPositive ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {log.change}
                    </td>
                    <td className="p-3 text-slate-500">{log.type}</td>
                    <td className="p-3 text-right text-slate-400">{log.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
