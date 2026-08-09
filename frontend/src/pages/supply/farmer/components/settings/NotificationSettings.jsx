import React from 'react';
import { Bell, Mail, MessageSquare, Volume2, Moon } from 'lucide-react';

export default function NotificationSettings({ notifications, onChange }) {
  const categories = [
    { key: 'newOrders', title: 'New Wholesale Orders', desc: 'Alert when a buyer places a new dispatch order.' },
    { key: 'customerMsgs', title: 'Customer Direct Messages', desc: 'Alert when a buyer sends a query in chat.' },
    { key: 'inventoryAlerts', title: 'Low Stock & Expiry Alerts', desc: 'Immediate notification when produce quantity falls low.' },
    { key: 'paymentNotifications', title: 'Payment & Payout Confirmation', desc: 'Alerts when funds clear into your bank account.' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Notification Channels & Alerts</h3>
        <p className="text-xs text-slate-500">Configure which marketplace notifications you receive via email and system alerts.</p>
      </div>

      <div className="space-y-3 text-xs">
        {categories.map((cat) => (
          <div key={cat.key} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
            <div>
              <span className="font-extrabold text-slate-800 block">{cat.title}</span>
              <span className="text-slate-400 text-[11px]">{cat.desc}</span>
            </div>
            <input
              type="checkbox"
              checked={notifications[cat.key] ?? true}
              onChange={(e) => onChange(cat.key, e.target.checked)}
              className="w-5 h-5 accent-emerald-600 cursor-pointer"
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Volume2 size={15} className="text-emerald-700" /> Sound Effects
            </span>
            <span className="text-slate-400 text-[11px]">Play chime on new order arrival.</span>
          </div>
          <input
            type="checkbox"
            checked={notifications.soundEnabled ?? true}
            onChange={(e) => onChange('soundEnabled', e.target.checked)}
            className="w-4 h-4 accent-emerald-600"
          />
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Moon size={15} className="text-emerald-700" /> Do Not Disturb (Quiet Hours)
            </span>
            <span className="text-slate-400 text-[11px]">Mute non-critical alerts between 10 PM - 6 AM.</span>
          </div>
          <input
            type="checkbox"
            checked={notifications.quietHours ?? false}
            onChange={(e) => onChange('quietHours', e.target.checked)}
            className="w-4 h-4 accent-emerald-600"
          />
        </div>
      </div>
    </div>
  );
}