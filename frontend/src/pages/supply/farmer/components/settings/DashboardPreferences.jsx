import React from 'react';
import { LayoutDashboard, RefreshCw, Eye } from 'lucide-react';

export default function DashboardPreferences({ dashPref, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Dashboard Configuration</h3>
        <p className="text-xs text-slate-500">Personalize default views, widgets, and data refresh cycles.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Default Landing Screen</label>
          <select
            value={dashPref.landingPage || 'overview'}
            onChange={(e) => onChange('landingPage', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          >
            <option value="overview">Executive Overview</option>
            <option value="orders">Order Pipeline</option>
            <option value="products">Products & Inventory</option>
            <option value="messages">Realtime Messages</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Auto-Refresh Interval</label>
          <select
            value={dashPref.refreshInterval || '30s'}
            onChange={(e) => onChange('refreshInterval', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          >
            <option value="15s">Every 15 Seconds</option>
            <option value="30s">Every 30 Seconds</option>
            <option value="60s">Every 1 Minute</option>
            <option value="manual">Manual Refresh Only</option>
          </select>
        </div>
      </div>
    </div>
  );
}