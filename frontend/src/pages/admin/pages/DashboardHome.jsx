import React, { useContext } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import AdminWelcomeHero from '../components/AdminWelcomeHero';
import PlatformKpiOverview from '../components/PlatformKpiOverview';
import RevenueTrendWidget from '../components/RevenueTrendWidget';
import UserGrowthWidget from '../components/UserGrowthWidget';
import PendingApprovalsWidget from '../components/PendingApprovalsWidget';
import QuickActionsGrid from '../components/QuickActionsGrid';
import RecentActivityFeed from '../components/RecentActivityFeed';

// Batch 10 (Admin Dashboard Home) — final glue pass, same shape as
// Delivery Batch 4 and Farmer's original dashboard-glue batch. Every
// widget below was already wired to real data in this same batch (see
// each component's own comment); this file's own job is just the
// AuthContext wiring for AdminWelcomeHero's greeting, plus routing each
// PlatformKpiOverview card to the tab that actually explains it — the
// mock version sent every card to 'analytics' regardless of which KPI was
// clicked.
const KPI_CARD_TARGETS = {
  users: 'users',
  farmers: 'users',
  verification: 'verification',
  orders: 'orders',
  gmv: 'analytics',
  disputes: 'orders',
  refunds: 'orders',
};

export default function DashboardHome({ onNavigate }) {
  const { user } = useContext(AuthContext);

  return (
    <div className="space-y-6">
      <AdminWelcomeHero adminName={user?.firstName || 'Admin'} onNavigate={onNavigate} />

      <PlatformKpiOverview onCardClick={(id) => onNavigate && onNavigate(KPI_CARD_TARGETS[id] || 'analytics')} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <RevenueTrendWidget />
          <UserGrowthWidget />
        </div>
        <div className="space-y-6">
          <PendingApprovalsWidget onNavigate={onNavigate} />
          <QuickActionsGrid onNavigate={onNavigate} />
        </div>
      </div>

      <RecentActivityFeed />
    </div>
  );
}
