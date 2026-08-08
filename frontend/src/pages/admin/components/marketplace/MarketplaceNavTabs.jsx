import React from 'react';
import { Tags, Package, Percent, Megaphone } from 'lucide-react';

export const MARKETPLACE_TABS = [
  { id: 'categories', label: 'Categories', icon: Tags },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'promotions', label: 'Promotions', icon: Percent },
  { id: 'ads', label: 'Advertisements', icon: Megaphone },
];

export default function MarketplaceNavTabs({ activeTab, setActiveTab }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-2 rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
      <div className="flex items-center gap-1 min-w-max">
        {MARKETPLACE_TABS.map((tab) => {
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