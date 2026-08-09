import React, { useState, useMemo } from 'react';
import HistoryKpis from '../components/history/HistoryKpis';
import RatingTrendChart from '../components/history/RatingTrendChart';
import DeliveryHistoryFilterBar from '../components/history/DeliveryHistoryFilterBar';
import DeliveryHistoryTable from '../components/history/DeliveryHistoryTable';
import { deliveryHistory, performanceTrend } from '../../../data/deliveryMockData';

export default function DeliveryHistory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [minRating, setMinRating] = useState(0);

  const filteredHistory = useMemo(() => {
    return deliveryHistory.filter((h) => {
      const matchesSearch = `${h.orderId} ${h.customerName}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRating = h.customerRating >= minRating;
      return matchesSearch && matchesRating;
    });
  }, [searchQuery, minRating]);

  return (
    <div className="space-y-6">
      <HistoryKpis history={deliveryHistory} />

      <RatingTrendChart data={performanceTrend} />

      <DeliveryHistoryFilterBar
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        minRating={minRating} setMinRating={setMinRating}
      />

      <DeliveryHistoryTable history={filteredHistory} />
    </div>
  );
}