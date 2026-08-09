import React from 'react';
import { LineChart, Award, Users, MapPin } from 'lucide-react';

export const ANALYTICS_TABS = [
  { id: 'overview', label: 'Overview', icon: LineChart },
  { id: 'sales', label: 'Sales', icon: Award },
  { id: 'users', label: 'Users & Retention', icon: Users },
  { id: 'regions', label: 'Regions', icon: MapPin },
];

export default function AnalyticsNavTabs({ activeTab, setActiveTab }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-2 rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
      <div className="flex items-center gap-1 min-w-max">
        {ANALYTICS_TABS.map((tab) => {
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
