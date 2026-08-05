import React from 'react';
import { AlertCircle, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function InventoryAlerts() {
  const alerts = [
    { id: '1', name: 'Nuwara Eliya Carrots', status: 'Out of Stock', severity: 'high', detail: '0 kg remaining • 4 buyer requests pending' },
    { id: '2', name: 'Fresh Green Beans', status: 'Low Stock', severity: 'medium', detail: '120 kg remaining • Threshold: 200 kg' },
    { id: '3', name: 'Organic Red Onions', status: 'Near Expiry', severity: 'low', detail: '400 kg harvested 12 days ago' },
  ];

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

      <div className="space-y-3">
        {alerts.map((a) => (
          <div
            key={a.id}
            className={`p-3.5 rounded-xl border flex items-start gap-3 ${
              a.severity === 'high' ? 'bg-rose-50/60 border-rose-200 text-rose-900' :
              a.severity === 'medium' ? 'bg-amber-50/60 border-amber-200 text-amber-900' :
              'bg-blue-50/60 border-blue-200 text-blue-900'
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
        ))}
      </div>
    </div>
  );
}