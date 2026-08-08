import React, { useState } from 'react';
import AnalyticsNavTabs from '../components/analytics/AnalyticsNavTabs';
import AnalyticsKpiOverview from '../components/analytics/AnalyticsKpiOverview';
import RevenueAnalyticsChart from '../components/analytics/RevenueAnalyticsChart';
import CategoryBreakdownChart from '../components/analytics/CategoryBreakdownChart';
import TopFarmersTable from '../components/analytics/TopFarmersTable';
import TopProductsTable from '../components/analytics/TopProductsTable';
import UserGrowthChart from '../components/analytics/UserGrowthChart';
import RetentionCohortTable from '../components/analytics/RetentionCohortTable';
import RegionBreakdownChart from '../components/analytics/RegionBreakdownChart';

export default function AnalyticsHub() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      <AnalyticsNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'overview' && (
        <>
          <AnalyticsKpiOverview />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <RevenueAnalyticsChart />
            <CategoryBreakdownChart />
          </div>
        </>
      )}

      {activeTab === 'sales' && (
        <div className="space-y-4">
          <TopFarmersTable />
          <TopProductsTable />
        </div>
      )}

      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <UserGrowthChart />
          <RetentionCohortTable />
        </div>
      )}

      {activeTab === 'regions' && <RegionBreakdownChart />}
    </div>
  );
}
