import React from 'react';
import DeliveryWelcomeHero from './components/DeliveryWelcomeHero';
import DeliveryKpiOverview from './components/DeliveryKpiOverview';
import PerformanceRatingWidget from './components/PerformanceRatingWidget';
import AvailabilityToggleWidget from './components/AvailabilityToggleWidget';
import AssignedDeliveriesWidget from './components/AssignedDeliveriesWidget';
import RecentDeliveryActivityFeed from './components/RecentDeliveryActivityFeed';

export default function DashboardHome({ onNavigate }) {
  return (
    <div className="space-y-6">
      <DeliveryWelcomeHero partnerName="Kasun" onNavigate={onNavigate} />

      <DeliveryKpiOverview onCardClick={(id) => onNavigate && onNavigate('deliveries')} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <PerformanceRatingWidget />
        </div>
        <div className="space-y-6">
          <AvailabilityToggleWidget />
          <AssignedDeliveriesWidget onNavigate={onNavigate} />
        </div>
      </div>

      <RecentDeliveryActivityFeed />
    </div>
  );
}