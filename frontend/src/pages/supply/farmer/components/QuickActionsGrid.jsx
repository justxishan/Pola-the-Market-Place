import React from 'react';
import { PlusCircle, RefreshCcw, ShoppingBag, Tag, FileText, MessageSquare } from 'lucide-react';

export default function QuickActionsGrid({ onNavigate }) {
  const actions = [
    { label: 'Add Crop', icon: PlusCircle, target: 'products', color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Update Stock', icon: RefreshCcw, target: 'inventory', color: 'text-blue-600 bg-blue-50' },
    { label: 'View Orders', icon: ShoppingBag, target: 'orders', color: 'text-amber-600 bg-amber-50' },
    { label: 'Promotions', icon: Tag, target: 'promotions', color: 'text-purple-600 bg-purple-50' },
    { label: 'Tax Report', icon: FileText, target: 'reports', color: 'text-teal-600 bg-teal-50' },
    { label: 'Messages', icon: MessageSquare, target: 'messages', color: 'text-indigo-600 bg-indigo-50' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Quick Actions</h3>
        <p className="text-xs text-slate-500">Shortcuts to manage daily farm tasks</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {actions.map((act, i) => {
          const Icon = act.icon;
          return (
            <button
              key={i}
              onClick={() => onNavigate && onNavigate(act.target)}
              className="flex flex-col items-center justify-center p-3.5 rounded-xl border border-slate-200/60 hover:border-emerald-500 hover:shadow-md transition duration-200 bg-slate-50/50 hover:bg-white group"
            >
              <div className={`p-2.5 rounded-xl ${act.color} mb-2 group-hover:scale-110 transition-transform`}>
                <Icon size={18} />
              </div>
              <span className="text-xs font-bold text-slate-700 group-hover:text-emerald-800">{act.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}