import React from 'react';
import AdminWelcomeHero from '../components/AdminWelcomeHero';
import PlatformKpiOverview from '../components/PlatformKpiOverview';
import RevenueTrendWidget from '../components/RevenueTrendWidget';
import UserGrowthWidget from '../components/UserGrowthWidget';
import PendingApprovalsWidget from '../components/PendingApprovalsWidget';
import QuickActionsGrid from '../components/QuickActionsGrid';
import RecentActivityFeed from '../components/RecentActivityFeed';

export default function DashboardHome({ onNavigate }) {
  return (
    <div className="space-y-6">
      <AdminWelcomeHero adminName="Dilani" onNavigate={onNavigate} />

      <PlatformKpiOverview onCardClick={(id) => onNavigate && onNavigate('analytics')} />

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
