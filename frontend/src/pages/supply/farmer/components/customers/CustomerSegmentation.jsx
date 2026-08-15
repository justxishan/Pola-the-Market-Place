
import React, { useState, useEffect } from 'react';
import { fetchCustomerAnalytics } from '../../../../../api/analytics';

// Batch 6 (Frontend Wiring Plan) — wired to GET /farmers/analytics/customers
// (backend Batch 7). The old "Inactive Buyers (No orders 60d)" segment is
// dropped — the response has no last-order date, only a lifetime
// orderCount/totalSpent snapshot, so recency-based segmentation isn't
// derivable without a backend change. The other four segments are real,
// computed client-side from the same customer list:
//  - New / One-Time: orderCount === 1
//  - Returning: orderCount >= 2 (matches the backend's own repeatBuyerCount)
//  - Frequent: orderCount >= 3 — a simple threshold on real data, same
//    pattern as the backend's own lowStockThreshold, not a fabricated count
//  - VIP High Value: totalSpent >= LKR 50,000 — same kind of threshold
const VIP_THRESHOLD = 50000;
const FREQUENT_THRESHOLD = 3;

export default function CustomerSegmentation({ onSelectSegment }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCustomerAnalytics()
      .then((result) => setCustomers(result.customers || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load customer segments'))
      .finally(() => setLoading(false));
  }, []);

  const segments = [
    {
      title: 'New / One-Time',
      count: customers.filter((c) => c.orderCount === 1).length,
      badge: '1 Order',
      color: 'bg-blue-50 border-blue-200 text-blue-900'
    },
    {
      title: 'Returning Buyers',
      count: customers.filter((c) => c.orderCount >= 2).length,
      badge: '2+ Orders',
      color: 'bg-emerald-50 border-emerald-200 text-emerald-900'
    },
    {
      title: 'VIP High Value',
      count: customers.filter((c) => c.totalSpent >= VIP_THRESHOLD).length,
      badge: `LKR ${VIP_THRESHOLD.toLocaleString()}+ Spent`,
      color: 'bg-purple-50 border-purple-200 text-purple-900'
    },
    {
      title: 'Frequent Buyers',
      count: customers.filter((c) => c.orderCount >= FREQUENT_THRESHOLD).length,
      badge: `${FREQUENT_THRESHOLD}+ Orders`,
      color: 'bg-teal-50 border-teal-200 text-teal-900'
    },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Automatic Customer Segmentation</h3>
        <p className="text-xs text-slate-500">Group buyers dynamically based on ordering frequency and lifetime value</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-xs text-slate-400 text-center py-4">Loading…</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {segments.map((s, idx) => (
            <button
              key={idx}
              onClick={() => onSelectSegment && onSelectSegment(s.title)}
              className={`p-3.5 rounded-2xl border ${s.color} text-left transition hover:scale-[1.02] flex flex-col justify-between space-y-2`}
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wider block opacity-75">{s.badge}</span>
              <div className="font-black text-slate-900 text-sm">{s.title}</div>
              <div className="text-lg font-extrabold">{s.count} buyers</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
