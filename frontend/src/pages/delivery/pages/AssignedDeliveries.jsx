import React, { useState, useEffect, useMemo, useCallback } from 'react';
import DeliveryKpis from '../components/deliveries/DeliveryKpis';
import DeliveryFilterBar from '../components/deliveries/DeliveryFilterBar';
import DeliveryQueueTable from '../components/deliveries/DeliveryQueueTable';
import DeliveryDetailsDrawer from '../components/deliveries/DeliveryDetailsDrawer';
import AcceptRejectModal from '../components/deliveries/AcceptRejectModal';
import ConfirmDeliveryModal from '../components/deliveries/ConfirmDeliveryModal';
import {
  getDeliveryPool, getAssignedDeliveries, acceptAssignment, rejectAssignment,
  markPickedUp, markInTransit, confirmDelivery
} from '../../../api/delivery';
import useDeliveryActionLogger from '../hooks/useDeliveryActionLogger';

// Delivery Portal Batch 1 (Assignment Foundation + Pool/Queue), extended in
// Batch 2 (In-Transit Execution) for the pickup/confirm actions below.
//
// Maps a real, populated Order (from GET /delivery/pool or
// /delivery/assigned — see deliveryService's DELIVERY_POPULATE) into the
// shape DeliveryQueueTable/DeliveryKpis/DeliveryDetailsDrawer already
// expect, which used to come from deliveryMockData.js's `deliveries` array.
// Exported so a later batch's dashboard widgets can reuse it, same pattern
// as OrderPipeline.jsx exporting STATUS_LABELS for RecentOrdersTable.
//
// Real backend orders have no separate "delivery" record — deliveryPartnerId
// /deliveryStatus live directly on Order (see the ADR in
// backend/models/Order.js) — so `deliveryId` below is just the order's own id.
//
// Fields with no real backend source yet, left as honest placeholders:
//   - `distance` — no geocoding/routing service exists in this plan; shows '—'.
//   - `itemsSummary` — simplified to an item count rather than a weight
//     total, since Product.unit isn't uniform (kg/dozen/etc.) across a
//     single order's items.
// The old mock's 'Rejected' status has no backend equivalent — rejecting an
// assignment here returns the order to the pool (deliveryStatus ->
// 'Unassigned') rather than a terminal state, so it will never appear with
// real data.
export const DELIVERY_STATUS_LABELS = {
  Unassigned: 'Assigned',   // sitting in the pool, unclaimed — from THIS partner's perspective, it's an offer to accept
  Assigned: 'Accepted',     // claimed by this partner, not yet picked up
  PickedUp: 'Picked Up',
  InTransit: 'In Transit',
  Delivered: 'Delivered'
};

export function toDeliveryUiShape(order) {
  const customerUser = order.customerId?.userId;
  const farmerDoc = order.farmerId;
  const itemCount = (order.items || []).length;

  return {
    deliveryId: order._id,
    orderId: `#${String(order._id).slice(-6).toUpperCase()}`,
    deliveryStatus: DELIVERY_STATUS_LABELS[order.deliveryStatus] || order.deliveryStatus,
    customerName: customerUser ? `${customerUser.firstName} ${customerUser.lastName}` : 'Customer',
    customerPhone: customerUser?.mobileNumber || '—',
    pickupLocation: farmerDoc
      ? `${farmerDoc.farmName || 'Farm'}${farmerDoc.farmAddress ? ', ' + farmerDoc.farmAddress : ''}`
      : '—',
    dropoffAddress: order.deliveryAddress
      ? `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`
      : '—',
    itemsSummary: `${itemCount} item${itemCount === 1 ? '' : 's'}`,
    codAmount: order.totalAmount || 0,
    distance: '—',
    notes: order.notes || ''
  };
}

// Combines two real endpoints into one list, matching the existing single-
// table UI: the shared pool (unclaimed orders anyone Available can accept)
// and this partner's own assigned queue (already claimed, in progress).
// Accept/reject/pickup/confirm are all wired to the real backend as of
// Batch 2 (In-Transit Execution). NOTE: because getAssignedDeliveries()
// only ever returns Assigned/PickedUp/InTransit orders (not Delivered ones
// — that's Batch 3's delivery-history scope), a just-delivered order simply
// drops off this list on the next refetch rather than showing a "Delivered"
// row here; that's expected, not a bug.
export default function AssignedDeliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewTarget, setViewTarget] = useState(null);
  const [decisionTarget, setDecisionTarget] = useState(null); // { delivery, decision }
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { logAction } = useDeliveryActionLogger();

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([getDeliveryPool(), getAssignedDeliveries()])
      .then(([pool, assigned]) => {
        const poolItems = Array.isArray(pool) ? pool : pool.items || [];
        const assignedItems = Array.isArray(assigned) ? assigned : assigned.items || [];
        setDeliveries([...poolItems, ...assignedItems].map(toDeliveryUiShape));
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load deliveries'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const filteredDeliveries = useMemo(() => {
    return deliveries.filter((d) => {
      const matchesSearch =
        `${d.orderId} ${d.customerName}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus === 'All' || d.deliveryStatus === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [deliveries, searchQuery, selectedStatus]);

  const handleAccept = (d) => setDecisionTarget({ delivery: d, decision: 'accept' });
  const handleReject = (d) => setDecisionTarget({ delivery: d, decision: 'reject' });

  // "Mark Picked Up" is the single UI action that covers two backend
  // transitions (Assigned -> PickedUp -> InTransit): the table/drawer only
  // ever exposes one button between "Accepted" and "ready to confirm", so
  // picking something up and being en route to the drop-off are folded into
  // one click here rather than adding a second button nothing else calls.
  const handleMarkPickedUp = async (d) => {
    setActionError('');
    try {
      await markPickedUp(d.deliveryId);
      await markInTransit(d.deliveryId);
      logAction('Picked Up', `${d.orderId} from ${d.pickupLocation}`);
      load(); // refetch — status moves from Accepted straight to In Transit
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not mark this delivery as picked up');
    }
  };

  const handleConfirmDelivery = (d) => setConfirmTarget(d);

  const confirmDelivered = async (delivery) => {
    setActionError('');
    try {
      await confirmDelivery(delivery.deliveryId);
      logAction('Delivered', `${delivery.orderId} to ${delivery.customerName}`);
      setConfirmTarget(null);
      setViewTarget(null);
      load(); // refetch — a delivered order drops off this active-queue list
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not confirm this delivery');
    }
  };

  const confirmDecision = async (delivery, decision) => {
    setActionError('');
    try {
      if (decision === 'accept') {
        await acceptAssignment(delivery.deliveryId);
        logAction('Accepted', delivery.orderId);
      } else {
        await rejectAssignment(delivery.deliveryId);
        logAction('Rejected', delivery.orderId);
      }
      setDecisionTarget(null);
      setViewTarget(null);
      load(); // refetch — the accepted/rejected order moves between the pool and assigned lists
    } catch (err) {
      setActionError(err.response?.data?.message || `Could not ${decision} this delivery`);
    }
  };

  return (
    <div className="space-y-6">
      <DeliveryKpis deliveries={deliveries} />

      <DeliveryFilterBar
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus}
      />

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{error}</div>
      )}
      {actionError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl">{actionError}</div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center text-slate-400 text-xs">
          Loading deliveries…
        </div>
      ) : (
        <DeliveryQueueTable
          deliveries={filteredDeliveries}
          onView={setViewTarget}
          onAccept={handleAccept}
          onReject={handleReject}
          onMarkPickedUp={handleMarkPickedUp}
          onConfirmDelivery={handleConfirmDelivery}
        />
      )}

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