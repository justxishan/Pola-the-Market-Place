import React, { useState, useEffect, useMemo, useCallback } from 'react';
import RouteMapView from '../components/route/RouteMapView';
import RouteSummaryPanel from '../components/route/RouteSummaryPanel';
import StopList from '../components/route/StopList';
import StopStatusUpdater from '../components/route/StopStatusUpdater';
import { getAssignedDeliveries, markPickedUp, markInTransit, confirmDelivery } from '../../../api/delivery';
import useDeliveryActionLogger from '../hooks/useDeliveryActionLogger';

// Delivery Portal Batch 2 (In-Transit Execution).
//
// No geocoding/routing service exists in this plan, so RouteMapView's dot
// placement stays decorative — generated from a deterministic hash of each
// stop's id rather than real GPS coordinates — but every label, address,
// and status below comes from the real assigned-delivery data (the same
// GET /api/delivery/assigned AssignedDeliveries.jsx uses).
//
// Each active order (Assigned/PickedUp/InTransit) becomes exactly two
// stops: a pickup at the farm and a drop-off at the customer's address.
// "Mark Arrived" is purely a local UI cue — there's no backend concept of
// "arrived at a stop". "Complete Stop" is what actually calls the backend:
// completing a pickup stop fires markPickedUp + markInTransit together
// (this page has no separate action for the two, same choice
// AssignedDeliveries.jsx's single "Mark Picked Up" button makes), and
// completing a drop-off stop fires confirmDelivery.
const HUB_LABEL = 'Delivery Hub';
const HUB_COORD = { lat: 7.4818, lng: 80.3609 }; // decorative center point — no real geocoding exists

// Deterministic pseudo-offset from the hub, seeded by the stop's own id so a
// given order's pickup/drop-off pins stay in the same place across
// re-renders instead of jumping around randomly.
function hashOffset(id) {
  let hash = 0;
  const s = String(id);
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  const angle = (hash % 360) * (Math.PI / 180);
  const radius = 0.02 + ((hash % 100) / 100) * 0.08; // small spread around the hub, purely visual
  return { lat: HUB_COORD.lat + radius * Math.cos(angle), lng: HUB_COORD.lng + radius * Math.sin(angle) };
}

function buildStops(orders) {
  const stops = [];
  orders.forEach((order) => {
    const farmerDoc = order.farmerId;
    const pickupLabel = farmerDoc
      ? `${farmerDoc.farmName || 'Farm'}${farmerDoc.farmAddress ? ', ' + farmerDoc.farmAddress : ''}`
      : 'Pickup location';
    const dropoffLabel = order.deliveryAddress
      ? `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`
      : 'Drop-off location';
    const orderLabel = `#${String(order._id).slice(-6).toUpperCase()}`;
    const pickedUp = order.deliveryStatus === 'PickedUp' || order.deliveryStatus === 'InTransit';

    stops.push({
      stopId: `${order._id}-pickup`,
      orderRealId: order._id,
      orderId: orderLabel,
      type: 'pickup',
      label: pickupLabel,
      status: pickedUp ? 'done' : 'pending',
      eta: '—',
      ...hashOffset(`${order._id}-pickup`)
    });
    stops.push({
      stopId: `${order._id}-dropoff`,
      orderRealId: order._id,
      orderId: orderLabel,
      type: 'dropoff',
      label: dropoffLabel,
      status: 'pending',
      eta: '—',
      ...hashOffset(`${order._id}-dropoff`)
    });
  });
  return stops;
}

export default function DeliveryRoute() {
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [selectedStopId, setSelectedStopId] = useState(null);
  const { logAction } = useDeliveryActionLogger();

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getAssignedDeliveries()
      .then((orders) => {
        const items = Array.isArray(orders) ? orders : orders.items || [];
        const nextStops = buildStops(items);
        setStops(nextStops);
        setSelectedStopId((prev) => {
          if (prev && nextStops.some((s) => s.stopId === prev)) return prev;
          const next = nextStops.find((s) => s.status !== 'done');
          return next ? next.stopId : (nextStops[0]?.stopId ?? null);
        });
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load your route'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const currentStopId = useMemo(() => {
    const next = stops.find((s) => s.status !== 'done');
    return next ? next.stopId : null;
  }, [stops]);

  const selectedStop = stops.find((s) => s.stopId === selectedStopId) || null;
  const completedCount = stops.filter((s) => s.status === 'done').length;

  const updateStopStatus = (stopId, status) => {
    setStops((prev) => prev.map((s) => (s.stopId === stopId ? { ...s, status } : s)));
  };

  const handleMarkArrived = (stop) => {
    updateStopStatus(stop.stopId, 'in-progress');
    logAction('Arrived at Stop', `${stop.type === 'pickup' ? 'Pickup' : 'Drop-off'} · ${stop.orderId} · ${stop.label}`);
  };

  const handleCompleteStop = async (stop) => {
    setActionError('');
    try {
      if (stop.type === 'pickup') {
        await markPickedUp(stop.orderRealId);
        await markInTransit(stop.orderRealId);
      } else {
        await confirmDelivery(stop.orderRealId);
      }
      logAction('Completed Stop', `${stop.type === 'pickup' ? 'Pickup' : 'Drop-off'} · ${stop.orderId} · ${stop.label}`);
      load(); // refetch — reflects the real transition, and drops the order entirely once delivered
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not complete this stop');
    }
  };

  const routeSummary = {
    startLocation: HUB_LABEL,
    lat: HUB_COORD.lat,
    lng: HUB_COORD.lng,
    // No geocoding/routing service exists in this plan — distance/duration
    // stay honest placeholders rather than fabricated numbers.
    totalDistanceKm: '—',
    estimatedDuration: '—'
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{error}</div>
      )}
      {actionError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{actionError}</div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center text-slate-400 text-xs">
          Loading your route…
        </div>
      ) : stops.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center text-slate-400 text-xs">
          No active deliveries right now — accept one from the queue to see it here.
        </div>
      ) : (
        <>
          <RouteSummaryPanel summary={routeSummary} completedCount={completedCount} totalCount={stops.length} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <RouteMapView stops={stops} hub={routeSummary} selectedStopId={selectedStopId} />
              <StopList
                stops={stops}
                selectedStopId={selectedStopId}
                currentStopId={currentStopId}
                onSelectStop={setSelectedStopId}
              />
            </div>

            <StopStatusUpdater
              stop={selectedStop}
              isCurrent={selectedStop?.stopId === currentStopId}
              allDone={!currentStopId}
              onMarkArrived={handleMarkArrived}
              onCompleteStop={handleCompleteStop}
            />
          </div>
        </>
      )}
    </div>
  );
}
