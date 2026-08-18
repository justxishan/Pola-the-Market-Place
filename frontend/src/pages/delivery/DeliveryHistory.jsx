import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import HistoryKpis from './components/history/HistoryKpis';
import RatingTrendChart from './components/history/RatingTrendChart';
import DeliveryHistoryFilterBar from './components/history/DeliveryHistoryFilterBar';
import DeliveryHistoryTable from './components/history/DeliveryHistoryTable';
import { getDeliveryHistory } from '../../api/delivery';

// Batch 3. deliveryMockData.js's own comment flags `performanceTrend` as
// mock-only ("no rating-over-time entity"), but a genuine monthly trend can
// be derived client-side from the real history this page already fetches —
// same "compose from real data instead of inventing an endpoint" rule every
// other dashboard-glue batch in this project follows. Only Delivered items
// with a submitted rating count toward a month's average.
function buildMonthlyTrend(items) {
  const buckets = new Map(); // 'YYYY-MM' -> { deliveries, ratingSum, ratingCount }
  items.forEach((h) => {
    const d = new Date(h.completedDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const bucket = buckets.get(key) || { deliveries: 0, ratingSum: 0, ratingCount: 0 };
    bucket.deliveries += 1;
    if (h.customerRating != null) {
      bucket.ratingSum += h.customerRating;
      bucket.ratingCount += 1;
    }
    buckets.set(key, bucket);
  });

  return [...buckets.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, b]) => {
      const [year, month] = key.split('-');
      const period = new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('en-LK', { month: 'short', year: '2-digit' });
      return {
        period,
        deliveries: b.deliveries,
        rating: b.ratingCount ? Number((b.ratingSum / b.ratingCount).toFixed(1)) : 0
      };
    });
}

export default function DeliveryHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [minRating, setMinRating] = useState(0);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // A wide-enough page size for a first version — the filter bar has no
      // date range control today, so there's no server-side window to page
      // against yet. Revisit if a partner's full history regularly exceeds this.
      const result = await getDeliveryHistory({ page: 1, limit: 200 });
      setHistory(result.items);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load delivery history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredHistory = useMemo(() => {
    return history.filter((h) => {
      const matchesSearch = `${h.orderId} ${h.customerName}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRating = h.customerRating >= minRating;
      return matchesSearch && matchesRating;
    });
  }, [history, searchQuery, minRating]);

  const performanceTrend = useMemo(() => buildMonthlyTrend(history), [history]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400 gap-2">
        <Loader2 size={18} className="animate-spin" /> Loading delivery history...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center text-rose-600 text-sm font-semibold">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <HistoryKpis history={history} />

      <RatingTrendChart data={performanceTrend} />

      <DeliveryHistoryFilterBar
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        minRating={minRating} setMinRating={setMinRating}
      />

      <DeliveryHistoryTable history={filteredHistory} />
    </div>
  );
}