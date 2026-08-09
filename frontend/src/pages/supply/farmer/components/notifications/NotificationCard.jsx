import React from 'react';
import {
  ShoppingBag,
  Package,
  Boxes,
  UserCheck,
  MessageSquare,
  CreditCard,
  Zap,
  ShieldCheck,
  Clock,
  ChevronRight,
  MoreVertical
} from 'lucide-react';
import NotificationItemMenu from './NotificationItemMenu';

export default function NotificationCard({
  notification,
  isSelected,
  handleToggleSelect,
  setActiveNotification,
  activeMenuId,
  setActiveMenuId,
  handleMarkAsRead,
  handleArchive,
  handleDelete
}) {
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Orders':
        return <ShoppingBag className="w-4 h-4 text-emerald-600" />;
      case 'Products':
        return <Package className="w-4 h-4 text-blue-600" />;
      case 'Inventory':
        return <Boxes className="w-4 h-4 text-amber-600" />;
      case 'Customers':
        return <UserCheck className="w-4 h-4 text-indigo-600" />;
      case 'Messages':
        return <MessageSquare className="w-4 h-4 text-purple-600" />;
      case 'Payments':
        return <CreditCard className="w-4 h-4 text-emerald-700" />;
      case 'Marketing':
        return <Zap className="w-4 h-4 text-rose-500" />;
      case 'System':
      default:
        return <ShieldCheck className="w-4 h-4 text-teal-600" />;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'High':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-rose-50 text-rose-700 border border-rose-200/80 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" /> High Priority
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-200/80">
            Medium
          </span>
        );
      case 'Low':
      default:
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200">
            Low
          </span>
        );
    }
  };

  return (
    <div
      className={`group relative bg-white/90 backdrop-blur-md p-4 rounded-2xl border transition duration-200 flex items-start gap-3.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 ${
        !notification.isRead
          ? 'border-emerald-300/80 bg-emerald-50/20'
          : 'border-slate-200/80'
      }`}
    >
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => handleToggleSelect(notification.id)}
        className="mt-1.5 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer shrink-0"
      />

      <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
        !notification.isRead ? 'bg-white shadow-sm border border-emerald-100' : 'bg-slate-100'
      }`}>
        {getCategoryIcon(notification.category)}
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {!notification.isRead && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Unread Notification" />
            )}
            <h4 className={`text-xs font-bold text-slate-900 truncate ${!notification.isRead ? 'font-extrabold' : ''}`}>
              {notification.title}
            </h4>
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-bold text-[10px] rounded-md">
              {notification.relatedModule}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {getPriorityBadge(notification.priority)}
            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {notification.timestamp}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 line-clamp-2 font-medium">
          {notification.description}
        </p>

        <div className="pt-2 flex items-center justify-between">
          <button
            onClick={() => setActiveNotification(notification)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 hover:underline"
          >
            View Details <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <div className="relative">
            <button
              onClick={() => setActiveMenuId(activeMenuId === notification.id ? null : notification.id)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {activeMenuId === notification.id && (
              <NotificationItemMenu
                notification={notification}
                handleMarkAsRead={handleMarkAsRead}
                handleArchive={handleArchive}
                handleDelete={handleDelete}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}