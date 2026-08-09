import React, { useState, useMemo } from 'react';
import OrderKpis from '../components/orders/OrderKpis';
import OrderFilterBar from '../components/orders/OrderFilterBar';
import OrderTableView from '../components/orders/OrderTableView';
import OrderDetailsDrawer from '../components/orders/OrderDetailsDrawer';
import OrderAnalyticsSection from '../components/orders/OrderAnalyticsSection';
import { ShoppingCart, BarChart3, Bell } from 'lucide-react';

export default function OrderPipeline() {
  const [activeTab, setActiveTab] = useState('pipeline'); // 'pipeline' | 'analytics'
  const [activeStatusTab, setActiveStatusTab] = useState('All Orders');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [drawerOrder, setDrawerOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Rich initial dataset for order pipeline
  const [orders, setOrders] = useState([
    {
      id: 'ORD-8921',
      customerName: 'Keells Supermarket Colombo',
      customerPhone: '+94 11 234 5678',
      deliveryAddress: 'No. 112, Union Place, Colombo 02',
      itemsSummary: 'Fresh Red Onions (200 kg), Samba Rice (100 kg)',
      itemCount: 2,
      items: [
        { name: 'Fresh Red Onions', qtyKg: 200, pricePerKg: 320 },
        { name: 'Samba Rice (Grain)', qtyKg: 100, pricePerKg: 240 }
      ],
      subtotal: 88000,
      discount: 2000,
      deliveryFee: 3500,
      taxes: 1200,
      totalAmount: 90700,
      paymentStatus: 'Paid',
      deliveryMethod: 'Pola Logistics',
      assignedPartner: 'Pola Direct Truck #3',
      driverName: 'Saman Kumara',
      vehicleNo: 'WP - CAD 4421',
      status: 'New',
      orderDate: '2026-08-04 09:30 AM',
      expectedDelivery: '2026-08-05',
      customerNotes: 'Deliver early morning before store opens.',
      internalNotes: 'Call driver upon dispatch.'
    },
    {
      id: 'ORD-8918',
      customerName: 'Saman Wholesale Store',
      customerPhone: '+94 77 987 6543',
      deliveryAddress: 'Main Economic Center, Dambulla',
      itemsSummary: 'Samba Rice (500 kg)',
      itemCount: 1,
      items: [
        { name: 'Samba Rice (Grain)', qtyKg: 500, pricePerKg: 240 }
      ],
      subtotal: 120000,
      discount: 5000,
      deliveryFee: 2500,
      taxes: 0,
      totalAmount: 117500,
      paymentStatus: 'Paid',
      deliveryMethod: 'Self Pickup',
      assignedPartner: 'Buyer Lorry',
      driverName: 'Nimal Jayasuriya',
      vehicleNo: 'CP - EP 1209',
      status: 'In Transit',
      orderDate: '2026-08-03 04:15 PM',
      expectedDelivery: '2026-08-04',
      customerNotes: 'Will pickup with own truck.',
      internalNotes: ''
    },
    {
      id: 'ORD-8902',
      customerName: 'Fresh Veggies Kandy',
      customerPhone: '+94 81 223 9900',
      deliveryAddress: 'Peradeniya Road, Kandy',
      itemsSummary: 'Nuwara Eliya Carrots (150 kg)',
      itemCount: 1,
      items: [
        { name: 'Nuwara Eliya Carrots', qtyKg: 150, pricePerKg: 280 }
      ],
      subtotal: 42000,
      discount: 0,
      deliveryFee: 1800,
      taxes: 500,
      totalAmount: 44300,
      paymentStatus: 'Pending COD',
      deliveryMethod: 'Pola Express',
      assignedPartner: 'Speedy Couriers',
      driverName: 'Anura Bandara',
      vehicleNo: 'NC - AB 9081',
      status: 'Delivered',
      orderDate: '2026-08-01 11:00 AM',
      expectedDelivery: '2026-08-02',
      customerNotes: 'Check carrot freshness before unload.',
      internalNotes: 'Payment collected on delivery.'
    }
  ]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleUpdateStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    if (drawerOrder?.id === orderId) {
      setDrawerOrder(prev => ({ ...prev, status: newStatus }));
    }
    showToast(`Order #${orderId} status updated to ${newStatus}`);
  };

  const handleBulkStatusUpdate = (newStatus) => {
    setOrders(orders.map(o => selectedOrders.includes(o.id) ? { ...o, status: newStatus } : o));
    showToast(`Updated ${selectedOrders.length} orders to ${newStatus}`);
    setSelectedOrders([]);
  };

  const handleAcceptAllNew = () => {
    const newCount = orders.filter(o => o.status === 'New').length;
    setOrders(orders.map(o => o.status === 'New' ? { ...o, status: 'Accepted' } : o));
    showToast(`Accepted ${newCount} new incoming orders!`);
  };

  const handleSaveNotes = (orderId, note) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, internalNotes: note } : o));
    showToast(`Saved notes for Order #${orderId}`);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = 
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.itemsSummary.toLowerCase().includes(searchQuery.toLowerCase());

      const matchTab = activeStatusTab === 'All Orders' || o.status === activeStatusTab;
      return matchSearch && matchTab;
    });
  }, [orders, searchQuery, activeStatusTab]);

  return (
    <div className="space-y-6">
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#002E23] text-emerald-300 px-4 py-3 rounded-2xl shadow-xl border border-emerald-500/30 flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-2">
          <Bell size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header Bar */}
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

      {/* KPI Stats Strip */}
      <OrderKpis orders={orders} />

      {activeTab === 'pipeline' ? (
        <>
          {/* Filtering and Actions Bar */}
          <OrderFilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeStatusTab={activeStatusTab}
            setActiveStatusTab={setActiveStatusTab}
            dateRange={dateRange}
            setDateRange={setDateRange}
            selectedOrdersCount={selectedOrders.length}
            onAcceptAllNew={handleAcceptAllNew}
            onPrintDaily={() => window.print()}
            onExport={() => showToast('Order ledger exported to CSV successfully.')}
            onBulkStatusUpdate={handleBulkStatusUpdate}
          />

          {/* Core Table View */}
          <OrderTableView
            orders={filteredOrders}
            selectedOrders={selectedOrders}
            setSelectedOrders={setSelectedOrders}
            onViewDetails={setDrawerOrder}
            onUpdateStatus={handleUpdateStatus}
            onPrintInvoice={(o) => setDrawerOrder(o)}
          />
        </>
      ) : (
        <OrderAnalyticsSection />
      )}

      {/* Order Details Slide-Over Drawer */}
      {drawerOrder && (
        <OrderDetailsDrawer
          order={drawerOrder}
          onClose={() => setDrawerOrder(null)}
          onUpdateStatus={handleUpdateStatus}
          onSaveNotes={handleSaveNotes}
        />
      )}
    </div>
  );
}