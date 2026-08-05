import React from 'react';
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

export default function DashboardHome({ onNavigate }) {
  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <WelcomeHero 
        farmerName="Janaka" 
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