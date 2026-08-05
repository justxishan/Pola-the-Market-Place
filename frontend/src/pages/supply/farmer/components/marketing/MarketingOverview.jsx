import React from 'react';
import { 
  Megaphone, Tag, Zap, Package, Star, Calendar, 
  Users, BarChart3, TrendingUp, TrendingDown, Plus, ArrowUpRight 
} from 'lucide-react';

export function MarketingOverview({ onNavigateTab, onOpenCreateModal }) {
  const kpis = [
    { title: 'Active Campaigns', value: '12', trend: '+3 this week', isPositive: true, icon: Megaphone },
    { title: 'Products on Promotion', value: '48', trend: '+14% catalog', isPositive: true, icon: Package },
    { title: 'Coupons Redeemed', value: '1,284', trend: '+22.5%', isPositive: true, icon: Tag },
    { title: 'Campaign Revenue', value: 'LKR 2.8M', trend: '+18.2%', isPositive: true, icon: TrendingUp },
    { title: 'Total Discounts Given', value: 'LKR 340K', trend: '12.1% margin', isPositive: true, icon: Tag },
    { title: 'Campaign Conversion', value: '8.4%', trend: '+1.2%', isPositive: true, icon: BarChart3 },
    { title: 'New Customers Acquired', value: '312', trend: '+15.4%', isPositive: true, icon: Users },
    { title: 'Campaign ROI', value: '4.2x', trend: 'LKR 4.2 per 1 spent', isPositive: true, icon: Zap },
  ];

  const activeCampaigns = [
    { id: 'CMP-001', name: 'Maha Harvest Festival Discount', type: 'Seasonal', status: 'Active', reach: '4.2k Buyers', conversion: '12.4%', rev: 'LKR 850,000' },
    { id: 'CMP-002', name: 'Flash Sale: Nuwara Eliya Carrots', type: 'Flash Sale', status: 'Active', reach: '1.8k Buyers', conversion: '18.1%', rev: 'LKR 420,000' },
    { id: 'CMP-003', name: 'VIP Buyer Bulk Samba Bundle', type: 'Bundle', status: 'Active', reach: '850 Buyers', conversion: '9.6%', rev: 'LKR 610,000' },
    { id: 'CMP-004', name: 'First Purchase LKR 500 Off', type: 'Coupon', status: 'Scheduled', reach: 'Pending', conversion: '-', rev: 'LKR 0' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Quick Hero Banner */}
      <div className="bg-[#002E23] rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-emerald-800/50">
        <div className="absolute -right-6 -bottom-6 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              Unified Campaign Engine
            </span>
            <h2 className="text-2xl font-black tracking-tight mt-2">Agri-Marketplace Marketing Hub</h2>
            <p className="text-xs text-slate-300 max-w-xl mt-1">
              Drive seasonal demand, boost wholesale inventory turnover, and incentivize repeat buyer orders across Sri Lanka.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => onOpenCreateModal('coupon')}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition shadow-lg shadow-emerald-500/20 flex items-center gap-1.5"
            >
              <Plus size={16} /> Quick Campaign
            </button>
          </div>
        </div>
      </div>

      {/* 8 KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition group">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{kpi.title}</span>
                <div className="p-2 bg-slate-50 group-hover:bg-emerald-50 rounded-xl transition text-slate-600 group-hover:text-emerald-700">
                  <Icon size={16} />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-black text-slate-900 tracking-tight block">{kpi.value}</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-1">
                  {kpi.trend}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Campaigns Quick Table */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800">Top Performing Active Campaigns</h3>
            <p className="text-[11px] text-slate-500">Real-time performance across promotion types</p>
          </div>
          <button onClick={() => onNavigateTab('analytics')} className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1">
            View Deep Analytics <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider bg-slate-50/30">
                <th className="p-4">Campaign Name</th>
                <th className="p-4">Type</th>
                <th className="p-4">Status</th>
                <th className="p-4">Audience Reach</th>
                <th className="p-4">Conversion</th>
                <th className="p-4 text-right">Revenue Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
              {activeCampaigns.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition cursor-pointer">
                  <td className="p-4 font-bold text-slate-900">{c.name}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10px] font-bold">
                      {c.type}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      c.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600">{c.reach}</td>
                  <td className="p-4 font-bold text-emerald-700">{c.conversion}</td>
                  <td className="p-4 text-right font-black text-slate-900">{c.rev}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MarketingOverview;