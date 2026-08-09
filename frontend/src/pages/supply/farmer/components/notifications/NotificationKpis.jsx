import React from 'react';
import { Bell, CheckCheck, AlertTriangle, ShoppingBag, ShieldCheck } from 'lucide-react';

export default function NotificationKpis({ stats }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Total</span>
          <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
            <Bell className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-black text-slate-900">{stats.total}</span>
          <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Active Center Logs</span>
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Unread</span>
          <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
            <CheckCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-black text-blue-700">{stats.unread}</span>
          <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Require Attention</span>
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">High Priority</span>
          <div className="p-2 bg-rose-50 text-rose-700 rounded-xl">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-black text-rose-700">{stats.highPriority}</span>
          <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Action Recommended</span>
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Orders Today</span>
          <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl">
            <ShoppingBag className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-black text-emerald-900">{stats.ordersToday}</span>
          <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Trading Center Updates</span>
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">System Alerts</span>
          <div className="p-2 bg-purple-50 text-purple-700 rounded-xl">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-black text-purple-900">{stats.systemAlerts}</span>
          <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Platform & Stock Audit</span>
        </div>
      </div>
    </div>
  );
}