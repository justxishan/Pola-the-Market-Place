import React, { useState } from 'react';
import { Plus, Minus, History } from 'lucide-react';

export default function InventorySyncLedger({ products, setProducts }) {
  const [auditLogs, setAuditLogs] = useState([
    { id: '1', crop: 'Samba Rice (Grain)', change: '+500 kg', type: 'Restock', date: '2026-08-04 09:30 AM', user: 'Janaka P.' },
    { id: '2', crop: 'Fresh Red Onions', change: '-200 kg', type: 'Order Fulfillment', date: '2026-08-03 04:15 PM', user: 'System (Keells Order)' },
    { id: '3', crop: 'Nuwara Eliya Carrots', change: '-50 kg', type: 'Spoilage Adjustment', date: '2026-08-01 11:00 AM', user: 'Janaka P.' }
  ]);

  const handleQuickAdjust = (id, delta) => {
    setProducts(products.map(p => {
      if (p.id === id) {
        const newQty = Math.max(0, p.quantityKg + delta);
        const status = newQty === 0 ? 'Out of Stock' : newQty < 200 ? 'Low Stock' : 'Available';

        const newLog = {
          id: Date.now().toString(),
          crop: p.name,
          change: `${delta > 0 ? '+' : ''}${delta} kg`,
          type: delta > 0 ? 'Manual Restock' : 'Manual Deduction',
          date: new Date().toLocaleString(),
          user: 'Farmer Portal'
        };
        setAuditLogs([newLog, ...auditLogs]);

        return { ...p, quantityKg: newQty, status };
      }
      return p;
    }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Direct Inventory Adjustments</h3>
          <p className="text-xs text-slate-500">Quickly adjust live stock quantities for direct listing sync.</p>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {products.map((p) => (
            <div key={p.id} className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="font-bold text-slate-800 text-sm">{p.name}</span>
                <span className="block text-[11px] text-slate-400">Current Stock: <strong className="text-slate-700">{p.quantityKg} kg</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleQuickAdjust(p.id, -50)}
                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 flex items-center gap-1 transition"
                >
                  <Minus size={12} /> 50kg
                </button>
                <button
                  onClick={() => handleQuickAdjust(p.id, 50)}
                  className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-lg border border-emerald-200 flex items-center gap-1 transition"
                >
                  <Plus size={12} /> 50kg
                </button>
                <button
                  onClick={() => handleQuickAdjust(p.id, 200)}
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-1 transition"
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

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                <th className="p-3">Crop Name</th>
                <th className="p-3">Adjustment</th>
                <th className="p-3">Event Type</th>
                <th className="p-3">Updated By</th>
                <th className="p-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-800">{log.crop}</td>
                  <td className={`p-3 font-extrabold ${log.change.startsWith('+') ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {log.change}
                  </td>
                  <td className="p-3 text-slate-500">{log.type}</td>
                  <td className="p-3 font-medium text-slate-600">{log.user}</td>
                  <td className="p-3 text-right text-slate-400">{log.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}