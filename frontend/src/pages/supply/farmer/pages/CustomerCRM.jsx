import React, { useState, useMemo } from 'react';
import CustomerKpis from '../components/customers/CustomerKpis';
import CustomerFilterBar from '../components/customers/CustomerFilterBar';
import CustomerTableView from '../components/customers/CustomerTableView';
import CustomerProfileDrawer from '../components/customers/CustomerProfileDrawer';
import CustomerAnalyticsSection from '../components/customers/CustomerAnalyticsSection';
import CustomerLoyaltySection from '../components/customers/CustomerLoyaltySection';
import CustomerReviewsSection from '../components/customers/CustomerReviewsSection';
import CustomerSegmentation from '../components/customers/CustomerSegmentation';
import { Users, BarChart3, Award, MessageSquare, Bell } from 'lucide-react';

export default function CustomerCRM() {
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'analytics' | 'loyalty' | 'reviews'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLoyalty, setSelectedLoyalty] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const [customers, setCustomers] = useState([
    {
      id: 'CUST-101',
      name: 'Keells Supermarket Colombo',
      email: 'purchasing@keells.lk',
      phone: '+94 11 234 5678',
      district: 'Colombo',
      address: 'No. 112, Union Place, Colombo 02',
      totalOrders: 14,
      totalSpent: 480000,
      lastPurchaseDate: '2026-08-04',
      rating: 5.0,
      loyaltyLevel: 'Platinum',
      status: 'Active',
      segment: 'VIP High Value',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    },
    {
      id: 'CUST-102',
      name: 'Saman Wholesale Store',
      email: 'saman@wholesaledambulla.lk',
      phone: '+94 77 987 6543',
      district: 'Dambulla',
      address: 'Economic Center Lot 14, Dambulla',
      totalOrders: 8,
      totalSpent: 220000,
      lastPurchaseDate: '2026-08-03',
      rating: 4.8,
      loyaltyLevel: 'Gold',
      status: 'Active',
      segment: 'Returning Buyers',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    },
    {
      id: 'CUST-103',
      name: 'Fresh Veggies Kandy',
      email: 'info@freshkandy.lk',
      phone: '+94 81 223 9900',
      district: 'Kandy',
      address: 'Peradeniya Road, Kandy',
      totalOrders: 1,
      totalSpent: 44300,
      lastPurchaseDate: '2026-08-01',
      rating: 4.5,
      loyaltyLevel: 'Bronze',
      status: 'Active',
      segment: 'New Customers',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
    }
  ]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery) ||
        c.district.toLowerCase().includes(searchQuery.toLowerCase());

      const matchLoyalty = selectedLoyalty === 'All' || c.loyaltyLevel === selectedLoyalty;
      const matchStatus = selectedStatus === 'All' || c.status === selectedStatus;
      const matchDistrict = selectedDistrict === 'All' || c.district === selectedDistrict;

      return matchSearch && matchLoyalty && matchStatus && matchDistrict;
    });
  }, [customers, searchQuery, selectedLoyalty, selectedStatus, selectedDistrict]);

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#002E23] text-emerald-300 px-4 py-3 rounded-2xl shadow-xl border border-emerald-500/30 flex items-center gap-2 text-xs font-bold animate-in fade-in">
          <Bell size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Customers CRM & Retention</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage buyer relationships, track purchase history, and run loyalty campaigns.
          </p>
        </div>

        <div className="flex bg-slate-200/80 p-1 rounded-xl border border-slate-300/60 text-xs font-bold">
          <button
            onClick={() => setActiveTab('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'list' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
          >
            <Users size={14} /> Customer List
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'analytics' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
          >
            <BarChart3 size={14} /> Behavior Analytics
          </button>
          <button
            onClick={() => setActiveTab('loyalty')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'loyalty' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
          >
            <Award size={14} /> Loyalty Program
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'reviews' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
          >
            <MessageSquare size={14} /> Reviews
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <CustomerKpis customers={customers} />

      {activeTab === 'list' && (
        <>
          <CustomerSegmentation onSelectSegment={(seg) => setSearchQuery(seg)} />
          <CustomerFilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedLoyalty={selectedLoyalty}
            setSelectedLoyalty={setSelectedLoyalty}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
            selectedDistrict={selectedDistrict}
            setSelectedDistrict={setSelectedDistrict}
            onExport={() => showToast('Customer directory exported to CSV successfully.')}
            onPromotionalMsg={() => showToast('Promotional message prompt ready to send.')}
            onCreateCampaign={() => showToast('Loyalty campaign initialized.')}
          />
          <CustomerTableView
            customers={filteredCustomers}
            onViewProfile={setSelectedCustomer}
            onSendMessage={(c) => showToast(`Opening direct chat with ${c.name}`)}
            onViewOrders={(c) => setSelectedCustomer(c)}
          />
        </>
      )}

      {activeTab === 'analytics' && <CustomerAnalyticsSection />}
      {activeTab === 'loyalty' && <CustomerLoyaltySection />}
      {activeTab === 'reviews' && <CustomerReviewsSection />}

      {/* Profile Slide-Over Drawer */}
      {selectedCustomer && (
        <CustomerProfileDrawer
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          onSaveNote={(id, note) => showToast(`Saved note for customer #${id}`)}
        />
      )}
    </div>
  );
}