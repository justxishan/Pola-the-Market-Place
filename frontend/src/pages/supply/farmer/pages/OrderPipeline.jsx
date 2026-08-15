import React, { useState, useEffect, useMemo, useCallback } from 'react';
import OrderKpis from '../components/orders/OrderKpis';
import OrderFilterBar from '../components/orders/OrderFilterBar';
import OrderTableView from '../components/orders/OrderTableView';
import OrderDetailsDrawer from '../components/orders/OrderDetailsDrawer';
import OrderAnalyticsSection from '../components/orders/OrderAnalyticsSection';
import OrderRejectModal from '../components/orders/OrderRejectModal';
import { ShoppingCart, BarChart3, Bell } from 'lucide-react';
import {
  getFarmerOrders,
  getFarmerOrderById,
  confirmOrder,
  rejectOrder,
  prepareOrder,
  dispatchOrder,
} from '../../../../api/farmerOrders';

// Real backend order statuses (see backend Batch 2's status-transition guard).
// The UI used to invent extra statuses — New/Accepted/Packed/Ready for
// Pickup/Completed/Returned/Refunded — that the backend has no concept of.
// Dropped in favor of the six the backend actually supports, so every status
// shown on screen is one the API can really be in.
export const STATUS_LABELS = {
  Placed: 'Placed',
  Confirmed: 'Confirmed',
  Preparing: 'Preparing',
  OutForDelivery: 'Out for Delivery',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
};

// Mirrors the backend's transition guard (backend Batch 2, step 2) so the UI
// never offers a jump the server will 400 on. Single source of truth for the
// whole Orders page instead of scattering `status === 'X'` checks per child.
const ALLOWED_TRANSITIONS = {
  Placed: ['Confirmed', 'Cancelled'],
  Confirmed: ['Preparing', 'Cancelled'],
  Preparing: ['OutForDelivery'],
  OutForDelivery: [],
  Delivered: [],
  Cancelled: [],
};

// Maps a populated backend Order doc to the flat shape this page's child
// components expect. Field names for customer/address/items are best
// guesses based on the models the backend plan references (Order, OrderItem,
// Address, Customer) — if any of these don't match the real schema, this is
// the one function to fix; nothing downstream should need to change.
const toUiShape = (o) => ({
  id: o._id,
  customerName: [o.customerId?.firstName, o.customerId?.lastName].filter(Boolean).join(' ') || 'Customer',
  customerPhone: o.customerId?.mobileNumber || o.customerId?.phone || '',
  deliveryAddress: o.deliveryAddress
    ? [o.deliveryAddress.addressLine1, o.deliveryAddress.city].filter(Boolean).join(', ')
    : '',
  items: (o.items || []).map((it) => ({
    name: it.productId?.productName || it.productName || 'Item',
    qty: it.quantity,
    unitPrice: it.unitPriceAtOrder ?? it.unitPrice ?? 0,
  })),
  itemCount: (o.items || []).length,
  itemsSummary: (o.items || [])
    .map((it) => it.productId?.productName || it.productName)
    .filter(Boolean)
    .join(', '),
  subtotal: o.subtotal ?? 0,
  discount: o.discount ?? 0,
  deliveryFee: o.deliveryFee ?? 0,
  taxes: o.taxes ?? 0,
  totalAmount: o.totalAmount ?? 0,
  paymentStatus: o.paymentStatus || 'Pending COD',
  status: o.status,
  orderDate: o.createdAt ? new Date(o.createdAt).toLocaleString() : '',
  customerNotes: o.customerNotes || '',
});

export default function OrderPipeline() {
  const [activeTab, setActiveTab] = useState('pipeline'); // 'pipeline' | 'analytics'
  const [activeStatusTab, setActiveStatusTab] = useState('All Orders');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [drawerOrder, setDrawerOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Order pending a reject reason — rejecting needs a reason, so it opens a
  // small modal instead of firing immediately like the other transitions.
  const [rejectTarget, setRejectTarget] = useState(null);

  const loadOrders = useCallback(() => {
    setLoading(true);
    getFarmerOrders()
      .then((data) => {
        const items = Array.isArray(data) ? data : data.items || [];
        setOrders(items.map(toUiShape));
        setLoadError('');
      })
      .catch((err) => setLoadError(err.response?.data?.message || 'Could not load your orders'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const patchOrder = (updatedDoc) => {
    const shaped = toUiShape(updatedDoc);
    setOrders((prev) => prev.map((o) => (o.id === shaped.id ? shaped : o)));
    setDrawerOrder((prev) => (prev?.id === shaped.id ? shaped : prev));
  };

  // Single entry point for every status change — dispatches to the correct
  // endpoint for the transition rather than trusting the caller picked a
  // legal one. `reason` is only used (and required) for Cancelled.
  const handleUpdateStatus = async (orderId, newStatus, reason) => {
    const current = orders.find((o) => o.id === orderId);
    if (!current) return;

    if (!ALLOWED_TRANSITIONS[current.status]?.includes(newStatus)) {
      showToast(`Can't move an order from ${STATUS_LABELS[current.status]} to ${STATUS_LABELS[newStatus]}.`);
      return;
    }

    try {
      let updated;
      if (newStatus === 'Confirmed') updated = await confirmOrder(orderId);
      else if (newStatus === 'Cancelled') updated = await rejectOrder(orderId, reason);
      else if (newStatus === 'Preparing') updated = await prepareOrder(orderId);
      else if (newStatus === 'OutForDelivery') updated = await dispatchOrder(orderId);
      else return;

      patchOrder(updated);
      showToast(`Order #${orderId} updated to ${STATUS_LABELS[newStatus]}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update this order');
    }
  };

  const handleRequestReject = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (order) setRejectTarget(order);
  };

  const handleConfirmReject = async (reason) => {
    if (!rejectTarget) return;
    await handleUpdateStatus(rejectTarget.id, 'Cancelled', reason);
    setRejectTarget(null);
  };

  // Bulk actions call the same guarded per-order endpoint for each selected
  // row and report how many actually succeeded. A mixed selection (some
  // Placed, some already Confirmed) will legitimately have partial
  // failures — that's surfaced in the toast rather than hidden.
  const handleBulkStatusUpdate = async (newStatus) => {
    const targets = [...selectedOrders];
    let succeeded = 0;
    for (const id of targets) {
      const before = orders.find((o) => o.id === id)?.status;
      if (!ALLOWED_TRANSITIONS[before]?.includes(newStatus)) continue;
      try {
        let updated;
        if (newStatus === 'Confirmed') updated = await confirmOrder(id);
        else if (newStatus === 'Preparing') updated = await prepareOrder(id);
        else if (newStatus === 'OutForDelivery') updated = await dispatchOrder(id);
        else continue;
        patchOrder(updated);
        succeeded += 1;
      } catch {
        // left as-is; counted in the "skipped" portion of the summary toast
      }
    }
    showToast(`${succeeded} of ${targets.length} orders updated to ${STATUS_LABELS[newStatus]}`);
    setSelectedOrders([]);
  };

  const handleConfirmAllNew = async () => {
    const placed = orders.filter((o) => o.status === 'Placed');
    let succeeded = 0;
    for (const o of placed) {
      try {
        const updated = await confirmOrder(o.id);
        patchOrder(updated);
        succeeded += 1;
      } catch {
        // skipped — reflected in the summary count below
      }
    }
    showToast(`Confirmed ${succeeded} of ${placed.length} new orders`);
  };

  const handleOpenDetails = async (order) => {
    setDrawerOrder(order); // show what we already have immediately
    try {
      const full = await getFarmerOrderById(order.id);
      patchOrder(full);
    } catch {
      // keep showing the list-view data if the detail fetch fails
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.itemsSummary.toLowerCase().includes(q);
      const matchTab = activeStatusTab === 'All Orders' || o.status === activeStatusTab;
      return matchSearch && matchTab;
    });
  }, [orders, searchQuery, activeStatusTab]);

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#002E23] text-emerald-300 px-4 py-3 rounded-2xl shadow-xl border border-emerald-500/30 flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-2">
          <Bell size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Orders Lifecycle Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor, process, fulfill, and track direct marketplace buyer orders.
          </p>
        </div>

        <div className="flex bg-slate-200/80 p-1 rounded-xl border border-slate-300/60 text-xs font-bold">
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'pipeline' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
          >
            <ShoppingCart size={14} /> Pipeline Table
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'analytics' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
          >
            <BarChart3 size={14} /> Order Analytics
          </button>
        </div>
      </div>

      {loadError && (
        <div className="p-3 bg-red-100 text-red-700 text-xs rounded-xl border border-red-200 font-medium">
          {loadError}
        </div>
      )}

      <OrderKpis orders={orders} />

      {activeTab === 'pipeline' ? (
        <>
          <OrderFilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeStatusTab={activeStatusTab}
            setActiveStatusTab={setActiveStatusTab}
            dateRange={dateRange}
            setDateRange={setDateRange}
            selectedOrdersCount={selectedOrders.length}
            onAcceptAllNew={handleConfirmAllNew}
            onPrintDaily={() => window.print()}
            onExport={() => showToast('CSV export is not wired to a backend endpoint yet.')}
            onBulkStatusUpdate={handleBulkStatusUpdate}
          />

          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center text-xs text-slate-400">
              Loading orders…
            </div>
          ) : (
            <OrderTableView
              orders={filteredOrders}
              selectedOrders={selectedOrders}
              setSelectedOrders={setSelectedOrders}
              onViewDetails={handleOpenDetails}
              onUpdateStatus={handleUpdateStatus}
              onRequestReject={handleRequestReject}
              onPrintInvoice={(o) => handleOpenDetails(o)}
            />
          )}
        </>
      ) : (
        <OrderAnalyticsSection />
      )}

      {drawerOrder && (
        <OrderDetailsDrawer
          order={drawerOrder}
          onClose={() => setDrawerOrder(null)}
          onUpdateStatus={handleUpdateStatus}
          onRequestReject={handleRequestReject}
        />
      )}

      {rejectTarget && (
        <OrderRejectModal
          order={rejectTarget}
          onCancel={() => setRejectTarget(null)}
          onConfirm={handleConfirmReject}
        />
      )}
    </div>
  );
}
