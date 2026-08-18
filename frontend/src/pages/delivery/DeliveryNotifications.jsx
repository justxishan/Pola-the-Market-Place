import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import NotificationFilterBar from './components/notifications/NotificationFilterBar';
import NotificationList from './components/notifications/NotificationList';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from '../../api/notifications';

// Batch 3. No new backend — /api/notifications is already role-agnostic
// and scoped to req.user._id (see cleanup Phase 6), so this is the same
// generic API Farmer's notification screen already consumes, just a
// different portal wiring it up.
export default function DeliveryNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchNotifications({ limit: 50 });
      setNotifications(result.items);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const matchesSearch = `${n.title} ${n.message}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedType === 'All' || n.type === selectedType;
      const matchesRead = !showUnreadOnly || !n.isRead;
      return matchesSearch && matchesType && matchesRead;
    });
  }, [notifications, searchQuery, selectedType, showUnreadOnly]);

  const handleMarkRead = async (notificationId) => {
    setNotifications((prev) => prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n)));
    try {
      await markNotificationRead(notificationId);
    } catch {
      load(); // reconcile with the server if the write failed
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await markAllNotificationsRead();
    } catch {
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-extrabold text-slate-800">Notifications</h2>
        <p className="text-xs text-slate-500">Delivery assignments and account alerts.</p>
      </div>

      <NotificationFilterBar
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        selectedType={selectedType} setSelectedType={setSelectedType}
        showUnreadOnly={showUnreadOnly} setShowUnreadOnly={setShowUnreadOnly}
      />

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 size={18} className="animate-spin" /> Loading notifications...
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center text-rose-600 text-sm font-semibold">
          {error}
        </div>
      ) : (
        <NotificationList
          notifications={filteredNotifications}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
        />
      )}
    </div>
  );
}
