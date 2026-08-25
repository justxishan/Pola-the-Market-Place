import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getMyProfile } from '../../api/delivery';
import ProfileCompletionBanner from '../../components/ProfileCompletionBanner';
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

  // Bug-fix pass (see NOTES.md) — powers the "finish your profile" banner
  // below, same pattern as Farmer's DashboardHome.
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    getMyProfile().then(setProfile).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {profile && (
        <ProfileCompletionBanner
          accent="blue"
          title="Finish setting up your delivery profile"
          onboardingPath="/onboarding/delivery"
          sections={[
            { label: 'Vehicle & license', complete: !!profile.vehicleDetailsComplete },
            { label: 'Bank account', complete: !!profile.bankAccountComplete },
          ]}
        />
      )}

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