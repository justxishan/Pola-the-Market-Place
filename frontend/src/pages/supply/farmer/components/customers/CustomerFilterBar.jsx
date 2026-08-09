import React from 'react';
import { Search, Download, Filter, Send, Award, BarChart2, X } from 'lucide-react';

export default function CustomerFilterBar({
  searchQuery, setSearchQuery,
  selectedLoyalty, setSelectedLoyalty,
  selectedStatus, setSelectedStatus,
  selectedDistrict, setSelectedDistrict,
  onExport,
  onPromotionalMsg,
  onCreateCampaign
}) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Global Live Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search customer name, ID, phone, email, or district..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Global Quick Action Shortcuts */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <button
            onClick={onPromotionalMsg}
            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0"
          >
            <Send size={14} /> Send Promo Msg
          </button>
          <button
            onClick={onCreateCampaign}
            className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0"
          >
            <Award size={14} /> Loyalty Campaign
          </button>
          <button
            onClick={onExport}
            className="px-3 py-2 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0 shadow-sm"
          >
            <Download size={14} /> Export Report
          </button>
        </div>
      </div>

      {/* Secondary Dropdown Filters */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
        <span className="font-bold text-slate-400 flex items-center gap-1 text-[11px] uppercase mr-1">
          <Filter size={12} /> Filters:
        </span>

        <select
          value={selectedLoyalty}
          onChange={(e) => setSelectedLoyalty(e.target.value)}
          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 focus:outline-none"
        >
          <option value="All">All Loyalty Tiers</option>
          <option value="Platinum">Platinum VIP</option>
          <option value="Gold">Gold</option>
          <option value="Silver">Silver</option>
          <option value="Bronze">Bronze</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 focus:outline-none"
        >
          <option value="All">All Districts</option>
          <option value="Colombo">Colombo</option>
          <option value="Kandy">Kandy</option>
          <option value="Dambulla">Dambulla</option>
          <option value="Galle">Galle</option>
          <option value="Jaffna">Jaffna</option>
        </select>

        {(selectedLoyalty !== 'All' || selectedStatus !== 'All' || selectedDistrict !== 'All') && (
          <button
            onClick={() => { setSelectedLoyalty('All'); setSelectedStatus('All'); setSelectedDistrict('All'); }}
            className="text-rose-600 hover:underline font-bold text-[11px] ml-auto"
          >
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}