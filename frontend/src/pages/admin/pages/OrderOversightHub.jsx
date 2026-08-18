import React, { useState, useEffect, useCallback, useMemo } from 'react';
import OrderOversightNavTabs from '../components/order-oversight/OrderOversightNavTabs';
import OrderOversightKpis from '../components/order-oversight/OrderOversightKpis';
import OrderOversightFilterBar from '../components/order-oversight/OrderOversightFilterBar';
import OrderOversightTableView from '../components/order-oversight/OrderOversightTableView';
import OrderOversightDetailsDrawer from '../components/order-oversight/OrderOversightDetailsDrawer';
import RefundQueueTable from '../components/order-oversight/RefundQueueTable';
import RefundDetailDrawer from '../components/order-oversight/RefundDetailDrawer';
import DisputeQueueTable from '../components/order-oversight/DisputeQueueTable';
import DisputeThreadView from '../components/order-oversight/DisputeThreadView';
import DisputeResolutionModal from '../components/order-oversight/DisputeResolutionModal';
import useAuditLog from '../hooks/useAuditLog';
import * as adminApi from '../../../api/admin';

// Admin Portal Batch 8 — Order Oversight (Disputes), wired to the real
// GET /api/admin/orders and GET/PATCH /api/admin/disputes endpoints. Same
// normalize-at-the-page-level pattern Batch 7's MarketplaceHub used: fetch
// once, translate the API shape into the field names the existing table/
// drawer components were already built against, so none of those
// components need to change (except DisputeResolutionModal — see its own
// comment for the one deliberate addition).
//
// Refunds tab: there's no separate Refund collection or approve/deny
// workflow on the backend — per the batch plan's ADR, a refund is the
// OUTCOME of resolving a dispute (refundAmount > 0), not a pending
// request. This tab filters the same disputes list for resolved disputes
// with a refund granted, so it reads as history rather than an actionable
// queue. RefundQueueTable/RefundDetailDrawer already hide their
// Approve/Deny buttons for any status other than 'Pending' — real refunds
// here are never 'Pending', so those buttons simply never render and no
// changes were needed in either component. RefundDecisionModal is
// consequently unused (no code path opens it) and intentionally left
// unimported here.
export default function OrderOversightHub() {
  const [activeTab, setActiveTab] = useState('orders');
  const { logAction } = useAuditLog();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewingOrder, setViewingOrder] = useState(null);

  const [disputes, setDisputes] = useState([]);
  const [disputesLoading, setDisputesLoading] = useState(true);
  const [disputesError, setDisputesError] = useState('');
  const [disputeActionError, setDisputeActionError] = useState('');
  const [viewingDispute, setViewingDispute] = useState(null);
  const [resolvingDispute, setResolvingDispute] = useState(null);
  const [viewingRefund, setViewingRefund] = useState(null);

  const customerLabel = (customerId) =>
    customerId?.userId ? `${customerId.userId.firstName} ${customerId.userId.lastName}` : '—';
  const farmerLabel = (farmerId) =>
    farmerId?.userId ? `${farmerId.userId.firstName} ${farmerId.userId.lastName}` : (farmerId?.farmName || '—');

  const normalizeOrder = (o) => ({
    id: o._id,
    customer: customerLabel(o.customerId),
    farmer: farmerLabel(o.farmerId),
    amount: o.totalAmount,
    date: (o.createdAt || '').slice(0, 10),
    status: o.displayStatus,
  });

  const normalizeDispute = (d) => ({
    id: d._id,
    orderId: d.orderId,
    customer: customerLabel(d.customerId),
    farmer: farmerLabel(d.farmerId),
    description: d.reason,
    status: d.status,
    openedDate: (d.createdAt || '').slice(0, 10),
    thread: (d.thread || []).map((m) => ({ sender: m.senderName, role: m.role, message: m.message })),
    refundAmount: d.refundAmount || 0,
    resolution: d.resolution,
  });

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError('');
    try {
      // Fetched unfiltered (a generous page), same as MarketplaceHub's
      // loadProducts — OrderOversightKpis needs true overall counts, and
      // search/status filtering happens client-side over this same list.
      const result = await adminApi.listOrders({ limit: 200 });
      setOrders(result.items.map(normalizeOrder));
    } catch (err) {
      setOrdersError(err.response?.data?.message || 'Failed to load orders.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const loadDisputes = useCallback(async () => {
    setDisputesLoading(true);
    setDisputesError('');
    try {
      const result = await adminApi.listDisputes({ limit: 50 });
      setDisputes(result.items.map(normalizeDispute));
    } catch (err) {
      setDisputesError(err.response?.data?.message || 'Failed to load disputes.');
    } finally {
      setDisputesLoading(false);
    }
  }, []);

  useEffect(() => { loadOrders(); }, [loadOrders]);
  useEffect(() => { loadDisputes(); }, [loadDisputes]);

  const filteredOrders = useMemo(() => orders.filter((o) => {
    const matchesSearch = `${o.id} ${o.customer} ${o.farmer}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || o.status === selectedStatus;
    return matchesSearch && matchesStatus;
  }), [orders, searchQuery, selectedStatus]);

  // Derived, not fetched — see the file-level comment on the Refunds tab.
  const refunds = useMemo(() => disputes
    .filter((d) => d.refundAmount > 0)
    .map((d) => ({
      id: d.id,
      orderId: d.orderId,
      customer: d.customer,
      reason: d.description,
      amount: d.refundAmount,
      status: d.status === 'Resolved' ? 'Approved' : d.status,
      requestedDate: d.openedDate,
    })), [disputes]);

  const confirmResolveDispute = async (dispute, resolution, refundAmount) => {
    setDisputeActionError('');
    try {
      await adminApi.resolveDispute(dispute.id, {
        status: 'Resolved',
        resolution,
        ...(refundAmount > 0 ? { refundAmount } : {}),
      });
      logAction('RESOLVE_DISPUTE', `Dispute #${dispute.id}${refundAmount > 0 ? ` — refund ${refundAmount}` : ''} — ${resolution}`);
      setResolvingDispute(null);
      setViewingDispute(null);
      await loadDisputes();
    } catch (err) {
      setDisputeActionError(err.response?.data?.message || 'Failed to resolve this dispute.');
    }
  };

  return (
    <div className="space-y-6">
      <OrderOversightNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'orders' && (
        <>
          {ordersError && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 font-medium">{ordersError}</div>
          )}
          <OrderOversightKpis orders={orders} />
          <OrderOversightFilterBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus} />
          {ordersLoading && orders.length === 0 ? (
            <div className="text-xs text-slate-500 font-medium p-4">Loading orders…</div>
          ) : (
            <OrderOversightTableView orders={filteredOrders} onView={setViewingOrder} />
          )}
        </>
      )}

      {activeTab === 'refunds' && (
        <RefundQueueTable refunds={refunds} onView={setViewingRefund} onApprove={() => {}} onDeny={() => {}} />
      )}

      {activeTab === 'disputes' && (
        <>
          {(disputesError || disputeActionError) && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 font-medium">{disputesError || disputeActionError}</div>
          )}
          {disputesLoading && disputes.length === 0 ? (
            <div className="text-xs text-slate-500 font-medium p-4">Loading disputes…</div>
          ) : (
            <DisputeQueueTable disputes={disputes} onView={setViewingDispute} />
          )}
        </>
      )}

      {viewingOrder && <OrderOversightDetailsDrawer order={viewingOrder} onClose={() => setViewingOrder(null)} />}

      {viewingRefund && (
        <RefundDetailDrawer refund={viewingRefund} onClose={() => setViewingRefund(null)} onApprove={() => {}} onDeny={() => {}} />
      )}

      {viewingDispute && (
        <DisputeThreadView dispute={viewingDispute} onClose={() => setViewingDispute(null)} onResolve={(d) => setResolvingDispute(d)} />
      )}
      {resolvingDispute && (
        <DisputeResolutionModal dispute={resolvingDispute} onClose={() => setResolvingDispute(null)} onConfirm={confirmResolveDispute} />
      )}
    </div>
  );
}
