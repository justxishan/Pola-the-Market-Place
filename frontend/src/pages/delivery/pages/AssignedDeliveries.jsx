import React, { useState, useMemo } from 'react';
import DeliveryKpis from '../components/deliveries/DeliveryKpis';
import DeliveryFilterBar from '../components/deliveries/DeliveryFilterBar';
import DeliveryQueueTable from '../components/deliveries/DeliveryQueueTable';
import DeliveryDetailsDrawer from '../components/deliveries/DeliveryDetailsDrawer';
import AcceptRejectModal from '../components/deliveries/AcceptRejectModal';
import ConfirmDeliveryModal from '../components/deliveries/ConfirmDeliveryModal';
import { deliveries as seedDeliveries } from '../../../data/deliveryMockData';
import useDeliveryActionLogger from '../hooks/useDeliveryActionLogger';

export default function AssignedDeliveries() {
  const [deliveries, setDeliveries] = useState(seedDeliveries);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewTarget, setViewTarget] = useState(null);
  const [decisionTarget, setDecisionTarget] = useState(null); // { delivery, decision }
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { logAction } = useDeliveryActionLogger();

  const filteredDeliveries = useMemo(() => {
    return deliveries.filter((d) => {
      const matchesSearch =
        `${d.orderId} ${d.customerName}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus === 'All' || d.deliveryStatus === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [deliveries, searchQuery, selectedStatus]);

  const updateStatus = (deliveryId, newStatus) => {
    setDeliveries((prev) => prev.map((d) => d.deliveryId === deliveryId ? { ...d, deliveryStatus: newStatus } : d));
  };

  const handleAccept = (d) => setDecisionTarget({ delivery: d, decision: 'accept' });
  const handleReject = (d) => setDecisionTarget({ delivery: d, decision: 'reject' });

  const handleMarkPickedUp = (d) => {
    updateStatus(d.deliveryId, 'Picked Up');
    logAction('Picked Up', `${d.orderId} from ${d.pickupLocation}`);
  };

  const handleConfirmDelivery = (d) => setConfirmTarget(d);

  const confirmDecision = (delivery, decision) => {
    updateStatus(delivery.deliveryId, decision === 'accept' ? 'Accepted' : 'Rejected');
    logAction(decision === 'accept' ? 'Accepted' : 'Rejected', delivery.orderId);
    setDecisionTarget(null);
    setViewTarget(null);
  };

  const confirmDelivered = (delivery) => {
    updateStatus(delivery.deliveryId, 'Delivered');
    logAction('Delivered', `${delivery.orderId} to ${delivery.customerName}`);
    setConfirmTarget(null);
    setViewTarget(null);
  };

  return (
    <div className="space-y-6">
      <DeliveryKpis deliveries={deliveries} />

      <DeliveryFilterBar
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus}
      />

      <DeliveryQueueTable
        deliveries={filteredDeliveries}
        onView={setViewTarget}
        onAccept={handleAccept}
        onReject={handleReject}
        onMarkPickedUp={handleMarkPickedUp}
        onConfirmDelivery={handleConfirmDelivery}
      />

      {viewTarget && (
        <DeliveryDetailsDrawer
          delivery={viewTarget}
          onClose={() => setViewTarget(null)}
          onAccept={handleAccept}
          onReject={handleReject}
          onMarkPickedUp={(d) => { handleMarkPickedUp(d); setViewTarget(null); }}
          onConfirmDelivery={handleConfirmDelivery}
        />
      )}

      {decisionTarget && (
        <AcceptRejectModal
          delivery={decisionTarget.delivery}
          decision={decisionTarget.decision}
          onClose={() => setDecisionTarget(null)}
          onConfirm={confirmDecision}
        />
      )}

      {confirmTarget && (
        <ConfirmDeliveryModal
          delivery={confirmTarget}
          onClose={() => setConfirmTarget(null)}
          onConfirm={confirmDelivered}
        />
      )}
    </div>
  );
}