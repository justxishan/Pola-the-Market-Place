import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../../../context/AuthContext';
import { fetchMyProfile } from '../../../../api/farmer';
import ProfileCompletionBanner from '../../../../components/ProfileCompletionBanner';
import WelcomeHero from '../components/WelcomeHero';
import KpiOverview from '../components/KpiOverview';
import SalesAnalyticsChart from '../components/SalesAnalyticsChart';
import OrderStatusChart from '../components/OrderStatusChart';
import TopSellingProducts from '../components/TopSellingProducts';
import RecentOrdersTable from '../components/RecentOrdersTable';
import InventoryAlerts from '../components/InventoryAlerts';
import NotificationsCenter from '../components/NotificationsCenter';
import ActivityTimeline from '../components/ActivityTimeline';
import QuickActionsGrid from '../components/QuickActionsGrid';
import WeatherWidget from '../components/WeatherWidget';
import MarketPriceWidget from '../components/MarketPriceWidget';
import PerformanceInsights from '../components/PerformanceInsights';
import UpcomingCalendar from '../components/UpcomingCalendar';
import FloatingAiAssistant from '../components/FloatingAiAssistant';

// Batch 7 (Frontend Wiring Plan) — final glue pass. Every widget below was
// already wired in an earlier batch (KpiOverview/SalesAnalyticsChart/
// OrderStatusChart/TopSellingProducts in Batch 6, InventoryAlerts in Batch 2)
// except the four touched in this batch: WelcomeHero (real farmer name),
// RecentOrdersTable, ActivityTimeline, and the compact NotificationsCenter
// widget (distinct from the full-page one under components/notifications/,
// wired in Batch 4). QuickActionsGrid and UpcomingCalendar are pure
// navigation/static widgets with no backing model in the batched backend
// plan — left as-is. WeatherWidget, MarketPriceWidget, PerformanceInsights,
// and FloatingAiAssistant are explicitly out of scope (step 7 of this
// batch) — none of them have a backend counterpart.
export default function DashboardHome({ onNavigate }) {
  const { user } = useContext(AuthContext);

  // Bug-fix pass (see NOTES.md) — powers the "finish your profile" banner
  // below. Best-effort: if the fetch fails, the banner just doesn't render
  // rather than breaking the rest of the dashboard.
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    fetchMyProfile().then(setProfile).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {profile && (
        <ProfileCompletionBanner
          accent="emerald"
          title="Finish setting up your farm profile"
          onboardingPath="/onboarding/farmer"
          sections={[
            { label: 'Farm details', complete: !!profile.farmDetailsComplete },
            { label: 'Verification', complete: !!profile.verificationSubmitted },
            { label: 'Bank account', complete: !!profile.bankAccountComplete },
          ]}
        />
      )}

      {/* Hero Welcome Banner */}
      <WelcomeHero
        farmerName={user?.firstName || 'Farmer'}
        onAddListing={() => onNavigate && onNavigate('products')}
        onNavigate={onNavigate}
      />

      {/* KPI Stats Overview Bar */}
      <KpiOverview onCardClick={(id) => onNavigate && onNavigate('analytics')} />

      {/* Primary Analytics & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <SalesAnalyticsChart />
          <RecentOrdersTable onNavigate={onNavigate} />
        </div>
        <div className="space-y-6">
          <OrderStatusChart onFilterStatus={() => onNavigate && onNavigate('orders')} />
          <QuickActionsGrid onNavigate={onNavigate} />
          <WeatherWidget />
        </div>
      </div>

      {/* Market Data & Inventory Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <MarketPriceWidget />
        <TopSellingProducts />
        <InventoryAlerts />
      </div>

      {/* Operational Activity, Schedule & Notifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <PerformanceInsights />
        <ActivityTimeline />
        <UpcomingCalendar />
        <NotificationsCenter />
      </div>

      {/* Floating AI Assistant Widget */}
      <FloatingAiAssistant />
    </div>
  );
}