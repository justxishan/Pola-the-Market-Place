import React from 'react';
import { CheckCheck, Inbox } from 'lucide-react';
import NotificationCard from './NotificationCard';

export default function NotificationList({
  filteredNotifications,
  selectedIds,
  handleToggleSelectAll,
  handleMarkAllAsRead,
  handleResetFilters,
  handleToggleSelect,
  setActiveNotification,
  activeMenuId,
  setActiveMenuId,
  handleMarkAsRead,
  handleArchive,
  handleDelete
}) {
  return (
    <div className="space-y-3">
      {/* List Action Bar */}
      <div className="flex items-center justify-between px-2 text-xs font-bold text-slate-500">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={
              filteredNotifications.length > 0 &&
              selectedIds.length === filteredNotifications.length
            }
            onChange={handleToggleSelectAll}
            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
          />
          <span>Select All Visible ({filteredNotifications.length})</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleMarkAllAsRead}
            className="text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark All as Read
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredNotifications.length === 0 ? (
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-800">You're all caught up!</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No new notifications match your active search or selected filters.
            </p>
          </div>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 bg-emerald-50 text-emerald-800 font-bold rounded-xl text-xs hover:bg-emerald-100 transition"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        /* Cards Grid */
        <div className="space-y-2.5">
          {filteredNotifications.map((notification) => {
            const isSelected = selectedIds.includes(notification.id);
            return (
              <NotificationCard
                key={notification.id}
                notification={notification}
                isSelected={isSelected}
                handleToggleSelect={handleToggleSelect}
                setActiveNotification={setActiveNotification}
                activeMenuId={activeMenuId}
                setActiveMenuId={setActiveMenuId}
                handleMarkAsRead={handleMarkAsRead}
                handleArchive={handleArchive}
                handleDelete={handleDelete}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}