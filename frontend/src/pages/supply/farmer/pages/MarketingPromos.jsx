import React, { useState } from 'react';
import { 
  Megaphone, Tag, Zap, Layers, Star, 
  Calendar, Users, BarChart3, Filter, Plus 
} from 'lucide-react';
import {
  MarketingOverview,
  MarketingCoupons,
  MarketingFlashSales,
  MarketingBundles,
  MarketingFeatured,
  MarketingSeasonal,
  MarketingCustomerCampaigns,
  MarketingAnalytics,
  CreateCampaignModal
} from '../components/marketing';

export function MarketingPromos() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDefaultType, setModalDefaultType] = useState('coupon');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Megaphone },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'flash', label: 'Flash Sales', icon: Zap },
    { id: 'bundles', label: 'Bundle Offers', icon: Layers },
    { id: 'featured', label: 'Featured Products', icon: Star },
    { id: 'seasonal', label: 'Seasonal Campaigns', icon: Calendar },
    { id: 'customer', label: 'Customer Campaigns', icon: Users },
    { id: 'analytics', label: 'Marketing Analytics', icon: BarChart3 },
  ];

  const handleOpenModal = (type = 'coupon') => {
    setModalDefaultType(type);
    setIsModalOpen(true);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Marketing Hub <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">Promotions & Campaigns</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Create, manage, and analyze promotional campaigns to maximize direct agricultural market reach.
          </p>
        </div>

        <button 
          onClick={() => handleOpenModal('coupon')}
          className="px-4 py-2.5 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs transition flex items-center gap-2 shadow-sm self-start md:self-auto"
        >
          <Plus size={16} /> Create Campaign
        </button>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex border-b border-slate-200 bg-white/80 backdrop-blur-md rounded-2xl p-1.5 shadow-sm overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                isActive 
                  ? 'bg-[#002E23] text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Icon size={15} className={isActive ? 'text-emerald-400' : 'text-slate-400'} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Render Active Tab Component */}
      <div className="mt-4">
        {activeTab === 'overview' && <MarketingOverview onNavigateTab={setActiveTab} onOpenCreateModal={handleOpenModal} />}
        {activeTab === 'coupons' && <MarketingCoupons onOpenCreateModal={handleOpenModal} />}
        {activeTab === 'flash' && <MarketingFlashSales onOpenCreateModal={handleOpenModal} />}
        {activeTab === 'bundles' && <MarketingBundles onOpenCreateModal={handleOpenModal} />}
        {activeTab === 'featured' && <MarketingFeatured />}
        {activeTab === 'seasonal' && <MarketingSeasonal />}
        {activeTab === 'customer' && <MarketingCustomerCampaigns />}
        {activeTab === 'analytics' && <MarketingAnalytics />}
      </div>

      {/* Unified Quick Creation Modal */}
      <CreateCampaignModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        defaultType={modalDefaultType} 
      />
    </div>
  );
}

export default MarketingPromos;