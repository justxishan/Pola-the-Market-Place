import React from 'react';
import { ShoppingCart, RefreshCcw, MessageSquareWarning } from 'lucide-react';

export const ORDER_TABS = [
  { id: 'orders', label: 'Monitor Orders', icon: ShoppingCart },
  { id: 'refunds', label: 'Refunds', icon: RefreshCcw },
  { id: 'disputes', label: 'Disputes', icon: MessageSquareWarning },
];

export default function OrderOversightNavTabs({ activeTab, setActiveTab }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-2 rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
      <div className="flex items-center gap-1 min-w-max">
        {ORDER_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                isActive ? 'bg-[#1A1A2E] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-red-400' : 'text-slate-400'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}