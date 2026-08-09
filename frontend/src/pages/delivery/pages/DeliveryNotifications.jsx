import React, { useState, useMemo } from 'react';
import NotificationFilterBar from '../components/notifications/NotificationFilterBar';
import NotificationList from '../components/notifications/NotificationList';
import { notifications as seedNotifications } from '../../../data/deliveryMockData';

export default function DeliveryNotifications() {
  const [notifications, setNotifications] = useState(seedNotifications);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const matchesSearch = `${n.title} ${n.message}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedType === 'All' || n.notificationType === selectedType;
      const matchesRead = !showUnreadOnly || !n.isRead;
      return matchesSearch && matchesType && matchesRead;
    });
  }, [notifications, searchQuery, selectedType, showUnreadOnly]);

  const handleMarkRead = (notificationId) => {
    setNotifications((prev) => prev.map((n) => n.notificationId === notificationId ? { ...n, isRead: true } : n));
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-extrabold text-slate-800">Notifications</h2>
        <p className="text-xs text-slate-500">Delivery assignments, payouts, ratings, and account alerts.</p>
      </div>

      <NotificationFilterBar
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        selectedType={selectedType} setSelectedType={setSelectedType}
        showUnreadOnly={showUnreadOnly} setShowUnreadOnly={setShowUnreadOnly}
      />

      <NotificationList
        notifications={filteredNotifications}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
      />
    </div>
  );
}
