import React, { useState, useMemo } from 'react';
import OrderOversightNavTabs from '../components/order-oversight/OrderOversightNavTabs';
import OrderOversightKpis from '../components/order-oversight/OrderOversightKpis';
import OrderOversightFilterBar from '../components/order-oversight/OrderOversightFilterBar';
import OrderOversightTableView from '../components/order-oversight/OrderOversightTableView';
import OrderOversightDetailsDrawer from '../components/order-oversight/OrderOversightDetailsDrawer';
import RefundQueueTable from '../components/order-oversight/RefundQueueTable';
import RefundDetailDrawer from '../components/order-oversight/RefundDetailDrawer';
import RefundDecisionModal from '../components/order-oversight/RefundDecisionModal';
import DisputeQueueTable from '../components/order-oversight/DisputeQueueTable';
import DisputeThreadView from '../components/order-oversight/DisputeThreadView';
import DisputeResolutionModal from '../components/order-oversight/DisputeResolutionModal';
import useAuditLog from '../hooks/useAuditLog';
import { adminOrders, adminRefunds, adminDisputes } from '../../../data/adminMockData';

export default function OrderOversightHub() {
  const [activeTab, setActiveTab] = useState('orders');
  const { logAction } = useAuditLog();

  const [orders] = useState(adminOrders);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewingOrder, setViewingOrder] = useState(null);

  const [refunds, setRefunds] = useState(adminRefunds);
  const [viewingRefund, setViewingRefund] = useState(null);
  const [decision, setDecision] = useState(null); // { refund, type: 'approve' | 'deny' }

  const [disputes, setDisputes] = useState(adminDisputes);
  const [viewingDispute, setViewingDispute] = useState(null);
  const [resolvingDispute, setResolvingDispute] = useState(null);

  const filteredOrders = useMemo(() => orders.filter(o => {
    const matchesSearch = `${o.id} ${o.customer} ${o.farmer}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || o.status === selectedStatus;
    return matchesSearch && matchesStatus;
  }), [orders, searchQuery, selectedStatus]);

  const openDecision = (refund, type) => setDecision({ refund, type });
  const confirmDecision = (refund, note) => {
    const newStatus = decision.type === 'approve' ? 'Approved' : 'Denied';
    setRefunds(prev => prev.map(r => r.id === refund.id ? { ...r, status: newStatus } : r));
    logAction(decision.type === 'approve' ? 'APPROVE_REFUND' : 'DENY_REFUND', `Refund #${refund.id}${note ? ' — ' + note : ''}`);
    setDecision(null);
    setViewingRefund(null);
  };

  const confirmResolveDispute = (dispute, resolution) => {
    setDisputes(prev => prev.map(d => d.id === dispute.id ? { ...d, status: 'Resolved' } : d));
    logAction('RESOLVE_DISPUTE', `Dispute #${dispute.id} — ${resolution}`);
    setResolvingDispute(null);
    setViewingDispute(null);
  };

  return (
    <div className="space-y-6">
      <OrderOversightNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'orders' && (
        <>
          <OrderOversightKpis orders={orders} />
          <OrderOversightFilterBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus} />
          <OrderOversightTableView orders={filteredOrders} onView={setViewingOrder} />
        </>
      )}

      {activeTab === 'refunds' && (
        <RefundQueueTable
          refunds={refunds}
          onView={setViewingRefund}
          onApprove={(r) => openDecision(r, 'approve')}
          onDeny={(r) => openDecision(r, 'deny')}
        />
      )}

      {activeTab === 'disputes' && (
        <DisputeQueueTable disputes={disputes} onView={setViewingDispute} />
      )}

      {viewingOrder && <OrderOversightDetailsDrawer order={viewingOrder} onClose={() => setViewingOrder(null)} />}

      {viewingRefund && (
        <RefundDetailDrawer
          refund={viewingRefund}
          onClose={() => setViewingRefund(null)}
          onApprove={(r) => openDecision(r, 'approve')}
          onDeny={(r) => openDecision(r, 'deny')}
        />
      )}
      {decision && (
        <RefundDecisionModal refund={decision.refund} decision={decision.type} onClose={() => setDecision(null)} onConfirm={confirmDecision} />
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