import React from 'react';
import { Sparkles } from 'lucide-react';
import { useNotificationLogic } from './useNotificationLogic';
import NotificationKpis from './NotificationKpis';
import NotificationFilterBar from './NotificationFilterBar';
import NotificationList from './NotificationList';
import NotificationDetailsDrawer from './NotificationDetailsDrawer';
import NotificationClearModal from './NotificationClearModal';

export default function NotificationsCenter({ onNavigate }) {
  const {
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
  } = useNotificationLogic();

  return (
    <div className="space-y-6 relative text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#002E23] text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/30 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* KPI Cards */}
      <NotificationKpis stats={stats} />

      {/* Filter and Search Bar */}
      <NotificationFilterBar
        selectedTab={selectedTab}
        setSelectedTab={setSelectedTab}
        categoryCounts={categoryCounts}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        selectedIds={selectedIds}
        handleBulkMarkRead={handleBulkMarkRead}
        handleBulkArchive={handleBulkArchive}
        handleBulkDelete={handleBulkDelete}
        handleResetFilters={handleResetFilters}
      />

      {/* Notification Cards List */}
      <NotificationList
        filteredNotifications={filteredNotifications}
        selectedIds={selectedIds}
        handleToggleSelectAll={handleToggleSelectAll}
        handleMarkAllAsRead={handleMarkAllAsRead}
        handleResetFilters={handleResetFilters}
        handleToggleSelect={handleToggleSelect}
        setActiveNotification={setActiveNotification}
        activeMenuId={activeMenuId}
        setActiveMenuId={setActiveMenuId}
        handleMarkAsRead={handleMarkAsRead}
        handleArchive={handleArchive}
        handleDelete={handleDelete}
      />

      {/* Slide-over Details Drawer */}
      <NotificationDetailsDrawer
        activeNotification={activeNotification}
        setActiveNotification={setActiveNotification}
        handleMarkAsRead={handleMarkAsRead}
        onNavigate={onNavigate}
      />

      {/* Confirmation Modal */}
      <NotificationClearModal
        showClearModal={showClearModal}
        setShowClearModal={setShowClearModal}
        handleClearAllConfirm={handleClearAllConfirm}
      />
    </div>
  );
}