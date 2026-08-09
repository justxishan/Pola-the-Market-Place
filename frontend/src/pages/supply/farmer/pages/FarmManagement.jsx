// src/pages/FarmManagement.jsx
import React from 'react';
import { useFarmLogic } from '../components/farm/useFarmLogic';
import { FarmHeader } from '../components/farm/FarmHeader';
import { FarmKpis } from '../components/farm/FarmKpis';
import { FarmVerificationBanner } from '../components/farm/FarmVerificationBanner';
import { FarmProfileSection } from '../components/farm/FarmProfileSection';
import { FarmGallerySection } from '../components/farm/FarmGallerySection';
import { FarmLocationSection } from '../components/farm/FarmLocationSection';
import { FarmOperatingSection } from '../components/farm/FarmOperatingSection';
import { FarmCertificationsSection } from '../components/farm/FarmCertificationsSection';
import { FarmDeliveryZones } from '../components/farm/FarmDeliveryZones';
import { FarmAnalyticsSection } from '../components/farm/FarmAnalyticsSection';
import { FarmEditDrawer } from '../components/farm/FarmEditDrawer';

export default function FarmManagement() {
  const {
    activeFarm: farmData,
    isEditDrawerOpen: isDrawerOpen,
    setIsEditDrawerOpen: setIsDrawerOpen,
    activeTab,
    setActiveTab,
    isSaving,
    toastMessage,
    handleSaveProfile,
  } = useFarmLogic();

  // Placeholder data: These are currently not managed by useFarmLogic
  const deliveryZones = [
    { id: 1, zone: 'Dambulla DEC Hub', radius: '10 km', fee: 'LKR 1,500', leadTime: '2 Hours' }
  ];
  
  const certifications = [
    { id: 1, title: 'GAP Certified', authority: 'Dambulla Trust', expiry: '2027-01-01', status: 'Verified' }
  ];

  const tabs = [
    { id: 'overview', label: 'Overview & Profile' },
    { id: 'logistics', label: 'Logistics & Zones' },
    { id: 'accreditation', label: 'Certifications' },
    { id: 'analytics', label: 'Analytics' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Header Banner */}
      <FarmHeader 
        farmData={farmData} 
        onOpenEdit={() => setIsDrawerOpen(true)} 
      />

      {/* Metrics Row */}
      <FarmKpis farmData={farmData} />

      {/* Verification Status */}
      <FarmVerificationBanner percentage={farmData?.completionPercentage || 0} />

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition border-b-2 ${
              activeTab === tab.id
                ? 'border-emerald-400 text-emerald-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content Display */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <FarmProfileSection farmData={farmData} />
            <FarmGallerySection />
          </div>
          <div className="space-y-6">
            <FarmLocationSection farmData={farmData} />
            <FarmOperatingSection />
          </div>
        </div>
      )}

      {activeTab === 'logistics' && (
        <div className="space-y-6">
          <FarmDeliveryZones zones={deliveryZones} />
          <FarmLocationSection farmData={farmData} />
        </div>
      )}

      {activeTab === 'accreditation' && (
        <div className="space-y-6">
          <FarmCertificationsSection certifications={certifications} />
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <FarmAnalyticsSection />
        </div>
      )}

      {/* Slide-over Edit Drawer */}
      <FarmEditDrawer 
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        farmData={farmData}
        onSave={handleSaveProfile}
        isSaving={isSaving}
      />
    </div>
  );
}