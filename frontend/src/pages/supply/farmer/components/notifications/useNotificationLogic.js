import { useState, useMemo } from 'react';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'NOTIF-1001',
    category: 'Orders',
    title: 'New Wholesale Order Received',
    description: 'Keells Supermarket placed an order for 500kg Samba Rice (ORD-9921).',
    timestamp: '2 min ago',
    date: '2026-08-05T09:15:00',
    priority: 'High',
    isRead: false,
    isArchived: false,
    relatedModule: 'Orders',
    relatedId: 'ORD-9921',
    meta: {
      buyer: 'Keells Supermarket Colombo',
      totalAmount: 'LKR 125,000',
      items: '500kg Samba Rice',
      deliverySlot: 'Aug 07, 2026 Morning'
    },
    recommendedAction: 'Verify inventory and accept order dispatch',
    actionRoute: '/orders'
  },
  {
    id: 'NOTIF-1002',
    category: 'Messages',
    title: 'Customer Inquiry Received',
    description: 'Saman Wholesale Store sent a message regarding red onion bulk discounts.',
    timestamp: '15 min ago',
    date: '2026-08-05T09:02:00',
    priority: 'Medium',
    isRead: false,
    isArchived: false,
    relatedModule: 'Messages',
    relatedId: 'MSG-8820',
    meta: {
      sender: 'Saman Wholesale Store',
      channel: 'Direct Chat',
      subject: 'Bulk discount for 1000kg grade A onions'
    },
    recommendedAction: 'Reply to customer in real-time messages',
    actionRoute: '/messages'
  },
  {
    id: 'NOTIF-1003',
    category: 'Inventory',
    title: 'Product Low Stock Warning',
    description: 'Nuwara Eliya Carrots (Batch #C-402) has fallen below the 50kg threshold.',
    timestamp: '45 min ago',
    date: '2026-08-05T08:32:00',
    priority: 'High',
    isRead: false,
    isArchived: false,
    relatedModule: 'Products',
    relatedId: 'PROD-402',
    meta: {
      currentStock: '32 kg remaining',
      reorderPoint: '50 kg',
      warehouse: 'Dambulla Central Storage'
    },
    recommendedAction: 'Update product stock or pause catalog listing',
    actionRoute: '/products'
  },
  {
    id: 'NOTIF-1004',
    category: 'Marketing',
    title: 'Flash Sale Launching Tomorrow',
    description: 'Dambulla Harvest Week promo goes live in 18 hours. 12 items enrolled.',
    timestamp: '2 hours ago',
    date: '2026-08-05T07:15:00',
    priority: 'Low',
    isRead: true,
    isArchived: false,
    relatedModule: 'Marketing',
    relatedId: 'CAMPAIGN-882',
    meta: {
      discountTier: '10% OFF Bulk Orders',
      enrolledProducts: '12 Items',
      duration: '48 Hours'
    },
    recommendedAction: 'Review featured items and campaign limits',
    actionRoute: '/marketing'
  },
  {
    id: 'NOTIF-1005',
    category: 'Payments',
    title: 'Weekly Payout Completed',
    description: 'LKR 310,000 has been transferred to Commercial Bank Account •••• 1102.',
    timestamp: '4 hours ago',
    date: '2026-08-05T05:00:00',
    priority: 'Medium',
    isRead: true,
    isArchived: false,
    relatedModule: 'Payments',
    relatedId: 'PAY-7711',
    meta: {
      amount: 'LKR 310,000',
      bankName: 'Commercial Bank of Ceylon',
      reference: 'PO-9711'
    },
    recommendedAction: 'View settlement breakdown in Business Hub',
    actionRoute: '/business'
  },
  {
    id: 'NOTIF-1006',
    category: 'System',
    title: 'Farm Verification Approved',
    description: 'Your GAP Certified Accreditation badge (Level 3 Seller) is now active.',
    timestamp: 'Yesterday',
    date: '2026-08-04T16:20:00',
    priority: 'High',
    isRead: true,
    isArchived: false,
    relatedModule: 'Farm',
    relatedId: 'VERIF-901',
    meta: {
      issuer: 'Dambulla Market Trust Authority',
      badgeLevel: 'Level 3 Gold Verified',
      benefits: 'Priority placement & lower commission'
    },
    recommendedAction: 'Check farm profile badges',
    actionRoute: '/farm-profile'
  },
  {
    id: 'NOTIF-1007',
    category: 'Products',
    title: 'Product Successfully Published',
    description: 'Organic Red Onions (Grade A) catalog entry is now visible to wholesalers.',
    timestamp: 'Yesterday',
    date: '2026-08-04T11:10:00',
    priority: 'Low',
    isRead: true,
    isArchived: false,
    relatedModule: 'Products',
    relatedId: 'PROD-881',
    meta: {
      unitPrice: 'LKR 240 / kg',
      availableQty: '1,200 kg'
    },
    recommendedAction: 'Manage product visibility in catalog',
    actionRoute: '/products'
  },
  {
    id: 'NOTIF-1008',
    category: 'System',
    title: 'Monthly Business Report Ready',
    description: 'July 2026 sales summary, logistics fee breakdown, and LTV report are available.',
    timestamp: '2 days ago',
    date: '2026-08-03T10:00:00',
    priority: 'Low',
    isRead: true,
    isArchived: false,
    relatedModule: 'System',
    relatedId: 'REP-2026-07',
    meta: {
      period: 'July 01 - July 31, 2026',
      totalRevenue: 'LKR 4,250,000'
    },
    recommendedAction: 'Download financial analytics report',
    actionRoute: '/business'
  },
  {
    id: 'NOTIF-1009',
    category: 'System',
    title: 'Scheduled System Maintenance',
    description: 'Platform servers will undergo routine upgrades on Sunday, Aug 09 from 02:00 to 04:00 AM.',
    timestamp: '3 days ago',
    date: '2026-08-02T14:00:00',
    priority: 'Medium',
    isRead: true,
    isArchived: false,
    relatedModule: 'System',
    relatedId: 'MAINT-004',
    meta: {
      downtime: '2 Hours',
      affectedServices: 'Live Chat & Instant Payout Request'
    },
    recommendedAction: 'Plan bulk orders outside maintenance window',
    actionRoute: '/help'
  }
];

export const CATEGORY_TABS = [
  'All',
  'Orders',
  'Products',
  'Inventory',
  'Customers',
  'Messages',
  'Payments',
  'Marketing',
  'System'
];

export function useNotificationLogic() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [selectedTab, setSelectedTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeNotification, setActiveNotification] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const stats = useMemo(() => {
    const total = notifications.length;
    const unread = notifications.filter((n) => !n.isRead).length;
    const highPriority = notifications.filter((n) => n.priority === 'High' && !n.isRead).length;
    const ordersToday = notifications.filter((n) => n.category === 'Orders').length;
    const systemAlerts = notifications.filter((n) => n.category === 'System' || n.category === 'Inventory').length;
    return { total, unread, highPriority, ordersToday, systemAlerts };
  }, [notifications]);

  const categoryCounts = useMemo(() => {
    const map = { All: notifications.length };
    CATEGORY_TABS.slice(1).forEach((cat) => {
      map[cat] = notifications.filter((n) => n.category === cat).length;
    });
    return map;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (item.isArchived) return false;
      if (selectedTab !== 'All' && item.category !== selectedTab) return false;
      if (statusFilter === 'Unread' && item.isRead) return false;
      if (statusFilter === 'Read' && !item.isRead) return false;
      if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false;

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        const matchModule = item.relatedModule.toLowerCase().includes(q);
        const matchId = item.id.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchModule && !matchId) return false;
      }

      return true;
    });
  }, [notifications, selectedTab, statusFilter, priorityFilter, searchQuery]);

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    triggerToast('All notifications marked as read');
  };

  const handleMarkAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n))
    );
    setActiveMenuId(null);
  };

  const handleArchive = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isArchived: true } : n))
    );
    if (activeNotification?.id === id) setActiveNotification(null);
    setActiveMenuId(null);
    triggerToast('Notification moved to archive');
  };

  const handleDelete = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (activeNotification?.id === id) setActiveNotification(null);
    setActiveMenuId(null);
    triggerToast('Notification permanently deleted');
  };

  const handleClearAllConfirm = () => {
    setNotifications([]);
    setSelectedIds([]);
    setActiveNotification(null);
    setShowClearModal(false);
    triggerToast('All notifications cleared');
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredNotifications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredNotifications.map((n) => n.id));
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkMarkRead = () => {
    setNotifications((prev) =>
      prev.map((n) => (selectedIds.includes(n.id) ? { ...n, isRead: true } : n))
    );
    setSelectedIds([]);
    triggerToast(`Marked ${selectedIds.length} notifications as read`);
  };

  const handleBulkArchive = () => {
    setNotifications((prev) =>
      prev.map((n) => (selectedIds.includes(n.id) ? { ...n, isArchived: true } : n))
    );
    setSelectedIds([]);
    triggerToast(`Archived ${selectedIds.length} notifications`);
  };

  const handleBulkDelete = () => {
    setNotifications((prev) => prev.filter((n) => !selectedIds.includes(n.id)));
    setSelectedIds([]);
    triggerToast(`Deleted ${selectedIds.length} notifications`);
  };

  const handleResetFilters = () => {
    setSelectedTab('All');
    setStatusFilter('All');
    setPriorityFilter('All');
    setSearchQuery('');
  };

  return {
    notifications,
    selectedTab,
    setSelectedTab,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    selectedIds,
    activeNotification,
    setActiveNotification,
    showClearModal,
    setShowClearModal,
    activeMenuId,
    setActiveMenuId,
    toastMessage,
    stats,
    categoryCounts,
    filteredNotifications,
    handleMarkAllAsRead,
    handleMarkAsRead,
    handleArchive,
    handleDelete,
    handleClearAllConfirm,
    handleToggleSelectAll,
    handleToggleSelect,
    handleBulkMarkRead,
    handleBulkArchive,
    handleBulkDelete,
    handleResetFilters
  };
}