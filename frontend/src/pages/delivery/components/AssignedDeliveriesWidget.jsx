import React, { useState, useEffect } from 'react';
import { Package, MapPin, ChevronRight, Loader2 } from 'lucide-react';
import { getAssignedDeliveries } from '../../../api/delivery';
import { toDeliveryUiShape, DELIVERY_STATUS_LABELS } from '../pages/AssignedDeliveries';

// Batch 4 (Delivery Dashboard Home) / step 2. Reuses Batch 1's
// getAssignedDeliveries() call plus the same toDeliveryUiShape mapper the
// full AssignedDeliveries.jsx page uses, so a delivery looks identical
// whether it's shown here or on the full queue page — same pattern as
// Farmer's RecentOrdersTable importing STATUS_LABELS from OrderPipeline.
// Limited to the 3 most recently assigned, since this is a dashboard
// glance, not the full queue (that's what "View All" / the deliveries
// tab is for).
const STATUS_BADGE = {
  [DELIVERY_STATUS_LABELS.Unassigned]: 'text-slate-700 bg-slate-100',
  [DELIVERY_STATUS_LABELS.Assigned]: 'text-blue-700 bg-blue-100',
  [DELIVERY_STATUS_LABELS.PickedUp]: 'text-indigo-700 bg-indigo-100',
  [DELIVERY_STATUS_LABELS.InTransit]: 'text-amber-700 bg-amber-100',
};

export default function AssignedDeliveriesWidget({ onNavigate }) {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAssignedDeliveries()
      .then((result) => {
        const items = Array.isArray(result) ? result : result.items || [];
        setDeliveries(items.map(toDeliveryUiShape).slice(0, 3));
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load your deliveries'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Assigned Deliveries</h3>
        <p className="text-xs text-slate-500">Your current queue</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8 text-slate-400 gap-2 text-xs">
          <Loader2 size={14} className="animate-spin" /> Loading...
        </div>
      ) : error ? (
        <p className="text-xs text-rose-600 font-semibold text-center py-4">{error}</p>
      ) : deliveries.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-4">No deliveries in your queue right now.</p>
      ) : (
        <div className="space-y-2.5">
          {deliveries.map((d) => (
            <button
              key={d.deliveryId}
              onClick={() => onNavigate && onNavigate('deliveries')}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition"
            >
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-lg bg-blue-50 text-blue-700">
                  <Package size={15} />
                </span>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-800">{d.orderId}</p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin size={10} /> {d.dropoffAddress}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[d.deliveryStatus] || 'text-slate-700 bg-slate-100'}`}>
                  {d.deliveryStatus}
                </span>
                <ChevronRight size={14} className="text-slate-400" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
