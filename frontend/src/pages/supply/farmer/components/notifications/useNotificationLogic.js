import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../../../../api/notifications';

export const CATEGORY_TABS = [
  'All',
  'Orders',
  'Products',
  'Inventory',
  'Customers',
  'Messages',
  'Payments',
  'Marketing',
  'System',
];

// Batch 4 (Frontend Wiring Plan) — backend/models/Notification.js only
// tracks `type: 'order' | 'promo' | 'chat' | 'system'`, not the richer
// category/priority/module taxonomy this UI was designed around (see the
// old notifications mock data). The maps below translate that smaller
// backend enum onto this UI's shape. `priority` in particular isn't a real
// backend field — there's no priority column on Notification — so it's a
// fixed per-type heuristic, not something that reflects server state.
const TYPE_TO_CATEGORY = {
  order: 'Orders',
  promo: 'Marketing',
  chat: 'Messages',
  system: 'System',
};

const TYPE_TO_PRIORITY = {
  order: 'High',
  chat: 'Medium',
  promo: 'Low',
  system: 'Medium',
};

// Matches FarmerLayout.jsx's navigationItems ids (no leading slash) — the
// same `tab` string DashboardHome/OrderStatusChart etc. already pass to
// onNavigate.
const TYPE_TO_ROUTE = {
  order: 'orders',
  promo: 'marketing',
  chat: 'messages',
  system: 'notifications',
};

const TYPE_TO_RECOMMENDED_ACTION = {
  order: 'Review the order in your Orders pipeline',
  chat: 'Reply in Messages',
  promo: 'Review the campaign in Marketing & Promos',
  system: 'No action needed',
};

const formatTimestamp = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const diffMin = Math.round((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  return date.toISOString().slice(0, 10);
};

// Maps a backend Notification doc to the flat shape this page's UI already
// expects — same pattern as ProductsCatalog.jsx's toUiShape / OrderPipeline's
// mapper. `isArchived` has no backend field either (no archive concept on
// the model) — it starts false for every notification and is only ever
// flipped client-side, see handleArchive below.
const toUiShape = (n) => {
  const category = TYPE_TO_CATEGORY[n.type] || 'System';
  return {
    id: n._id,
    category,
    title: n.title,
    description: n.message,
    date: n.createdAt,
    timestamp: formatTimestamp(n.createdAt),
    priority: TYPE_TO_PRIORITY[n.type] || 'Medium',
    isRead: n.isRead,
    isArchived: false,
    relatedModule: category,
    relatedId: n.relatedOrderId || n._id,
    recommendedAction: TYPE_TO_RECOMMENDED_ACTION[n.type] || 'Review this update',
    actionRoute: TYPE_TO_ROUTE[n.type] || 'notifications',
  };
};

export function useNotificationLogic() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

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

  const loadNotifications = useCallback(() => {
    setLoading(true);
    setLoadError('');
    // limit: 50 is the backend's hard cap (notificationService.listNotifications)
    // — good enough to show "everything" in one page for now; a real
    // "load more" would need to thread `page` through from the filter bar.
    return fetchNotifications({ limit: 50 })
      .then((data) => {
        const items = Array.isArray(data) ? data : data.items || [];
        setNotifications(items.map(toUiShape));
      })
      .catch((err) => {
        setLoadError(err.response?.data?.message || 'Could not load notifications');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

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
    markAllNotificationsRead()
      .then(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        triggerToast('All notifications marked as read');
      })
      .catch((err) => {
        triggerToast(err.response?.data?.message || 'Failed to mark all as read');
      });
  };

  // The backend only has PATCH /:id/read — there's no "mark unread" route
  // on notificationRoutes.js. Marking read goes through the real endpoint
  // and persists; toggling an already-read item back to unread is left as a
  // client-only affordance (won't survive a refresh) rather than removing
  // the "Mark Unread" option the UI already offers everywhere.
  const handleMarkAsRead = (id) => {
    const target = notifications.find((n) => n.id === id);
    setActiveMenuId(null);
    if (!target) return;

    if (target.isRead) {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: false } : n)));
      return;
    }

    markNotificationRead(id)
      .then(() => {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      })
      .catch((err) => {
        triggerToast(err.response?.data?.message || 'Failed to mark as read');
      });
  };

  // No archive concept on the backend model — client-side only, same as the
  // original mock. Flagging rather than faking a persisted archive.
  const handleArchive = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isArchived: true } : n))
    );
    if (activeNotification?.id === id) setActiveNotification(null);
    setActiveMenuId(null);
    triggerToast('Notification moved to archive');
  };

  // No delete endpoint on the backend either — client-side only.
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

  // Bulk mark-read hits the real per-id endpoint for each selection rather
  // than faking success client-side — a partial failure (e.g. one id 404s)
  // only updates the ones that actually succeeded and surfaces the rest,
  // same reasoning as OrderPipeline's handleAcceptAllNew.
  const handleBulkMarkRead = () => {
    const ids = selectedIds;
    Promise.allSettled(ids.map((id) => markNotificationRead(id))).then((results) => {
      const succeededIds = ids.filter((_, i) => results[i].status === 'fulfilled');
      const failedCount = results.length - succeededIds.length;
      setNotifications((prev) =>
        prev.map((n) => (succeededIds.includes(n.id) ? { ...n, isRead: true } : n))
      );
      setSelectedIds([]);
      triggerToast(
        failedCount > 0
          ? `Marked ${succeededIds.length} as read, ${failedCount} failed`
          : `Marked ${succeededIds.length} notifications as read`
      );
    });
  };

  // Client-only, same as handleArchive above — no backend endpoint.
  const handleBulkArchive = () => {
    setNotifications((prev) =>
      prev.map((n) => (selectedIds.includes(n.id) ? { ...n, isArchived: true } : n))
    );
    setSelectedIds([]);
    triggerToast(`Archived ${selectedIds.length} notifications`);
  };

  // Client-only, same as handleDelete above — no backend endpoint.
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
    loading,
    loadError,
    reloadNotifications: loadNotifications,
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
    handleResetFilters,
  };
}