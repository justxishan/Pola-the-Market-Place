import React, { useState, useMemo } from 'react';
import RouteMapView from '../components/route/RouteMapView';
import RouteSummaryPanel from '../components/route/RouteSummaryPanel';
import StopList from '../components/route/StopList';
import StopStatusUpdater from '../components/route/StopStatusUpdater';
import { routeStops as seedStops, routeSummary } from '../../../data/deliveryMockData';
import useDeliveryActionLogger from '../hooks/useDeliveryActionLogger';

export default function DeliveryRoute() {
  const [stops, setStops] = useState(seedStops);
  const { logAction } = useDeliveryActionLogger();

  const currentStopId = useMemo(() => {
    const next = stops.find((s) => s.status !== 'done');
    return next ? next.stopId : null;
  }, [stops]);

  const [selectedStopId, setSelectedStopId] = useState(currentStopId ?? stops[0]?.stopId ?? null);

  const selectedStop = stops.find((s) => s.stopId === selectedStopId) || null;
  const completedCount = stops.filter((s) => s.status === 'done').length;

  const updateStopStatus = (stopId, status) => {
    setStops((prev) => prev.map((s) => (s.stopId === stopId ? { ...s, status } : s)));
  };

  const handleMarkArrived = (stop) => {
    updateStopStatus(stop.stopId, 'in-progress');
    logAction('Arrived at Stop', `${stop.type === 'pickup' ? 'Pickup' : 'Drop-off'} · ${stop.orderId} · ${stop.label}`);
  };

  const handleCompleteStop = (stop) => {
    updateStopStatus(stop.stopId, 'done');
    logAction('Completed Stop', `${stop.type === 'pickup' ? 'Pickup' : 'Drop-off'} · ${stop.orderId} · ${stop.label}`);

    const idx = stops.findIndex((s) => s.stopId === stop.stopId);
    const next = stops.slice(idx + 1).find((s) => s.status !== 'done');
    if (next) setSelectedStopId(next.stopId);
  };

  return (
    <div className="space-y-6">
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
    </div>
  );
}