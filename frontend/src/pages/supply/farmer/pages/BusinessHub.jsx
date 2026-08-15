
import React, { useState } from 'react';
import { 
  BarChart3, DollarSign, Wallet, FileText, 
  Calculator, Activity, Calendar, Filter, Download, RefreshCw 
} from 'lucide-react';
import BusinessOverview from '../components/business/BusinessOverview';
import BusinessAnalytics from '../components/business/BusinessAnalytics';
import BusinessPayouts from '../components/business/BusinessPayouts';
// Import other tabs as you build them: Revenue, Reports, Taxes, Performance

export default function BusinessHub() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  // Batch 6 (Frontend Wiring Plan) — "Refresh Live Data" used to just spin
  // the icon for 800ms with no actual refetch. Overview/Analytics now key
  // their data fetch off this, so clicking Refresh re-calls the real
  // analytics endpoints instead of only animating.
  const [refreshKey, setRefreshKey] = useState(0);

  const tabs = [
    { name: 'Overview', icon: Activity },
    { name: 'Analytics', icon: BarChart3 },
    { name: 'Revenue', icon: DollarSign },
    { name: 'Payouts', icon: Wallet },
    { name: 'Reports', icon: FileText },
    { name: 'Taxes', icon: Calculator },
    { name: 'Performance', icon: Activity },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setRefreshKey((k) => k + 1);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300">
      
      {/* Header & Global Filters */}
      <div className="bg-white/90 backdrop-blur-md p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 sticky top-0 z-20">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Business Hub</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Centralized intelligence, financial tracking, and Dambulla DEC dispatch metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:gap-3">
          {/* Global Date Filter — cosmetic; the Analytics tab's own chart has
              a working date-range control (see BusinessAnalytics.jsx). A
              hub-wide filter that also drives Overview would need every
              overview field to accept a date range, which the backend's
              getOverview endpoint doesn't (it's a point-in-time snapshot). */}
          <button className="px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition">
            <Calendar size={14} className="text-emerald-600" />
            Last 30 Days
          </button>
          
          {/* Global Filter */}
          <button className="px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition">
            <Filter size={14} className="text-slate-400" />
            Filter Crop / Buyer
          </button>

          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

          {/* Quick Actions */}
          <button 
            onClick={handleRefresh}
            className={`p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl transition ${isRefreshing ? 'animate-spin' : ''}`}
            title="Refresh Live Data"
          >
            <RefreshCw size={14} />
          </button>
          <button className="px-4 py-2 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm shadow-emerald-900/20">
            <Download size={14} />
            Export Data
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-slate-200 hide-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.name;
          return (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                isActive 
                  ? 'bg-[#002E23] text-emerald-300 shadow-md' 
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-emerald-400' : 'text-slate-400'} />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Dynamic Tab Content rendering with smooth transitions */}
      <div className="transition-all duration-300">
        {activeTab === 'Overview' && <BusinessOverview refreshKey={refreshKey} />}
        {activeTab === 'Analytics' && <BusinessAnalytics refreshKey={refreshKey} />}
        {activeTab === 'Payouts' && <BusinessPayouts />}
        
        {/* Placeholders for other tabs */}
        {['Revenue', 'Reports', 'Taxes', 'Performance'].includes(activeTab) && (
          <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-16 text-center shadow-sm">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">{activeTab} Module</h3>
            <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
              This section is currently being integrated into the master layout. It will connect to your live Dambulla trading data shortly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
