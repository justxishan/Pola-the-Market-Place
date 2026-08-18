import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import DeliveryWelcomeHero from './components/DeliveryWelcomeHero';
import DeliveryKpiOverview from './components/DeliveryKpiOverview';
import PerformanceRatingWidget from './components/PerformanceRatingWidget';
import AvailabilityToggleWidget from './components/AvailabilityToggleWidget';
import AssignedDeliveriesWidget from './components/AssignedDeliveriesWidget';
import RecentDeliveryActivityFeed from './components/RecentDeliveryActivityFeed';

// Batch 4 (Delivery Dashboard Home) — final glue pass, same shape as
// Farmer's Batch 7. PerformanceRatingWidget and AvailabilityToggleWidget
// were already wired to real data in Batch 3; this batch only touches
// DeliveryWelcomeHero (real partner name), DeliveryKpiOverview,
// AssignedDeliveriesWidget, and RecentDeliveryActivityFeed.
export default function DashboardHome({ onNavigate }) {
  const { user } = useContext(AuthContext);

  return (
    <div className="space-y-6">
      <DeliveryWelcomeHero partnerName={user?.firstName || 'Partner'} onNavigate={onNavigate} />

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
