import React from 'react';
import { X, ExternalLink, ShoppingBag, Package, Boxes, UserCheck, MessageSquare, CreditCard, Zap, ShieldCheck } from 'lucide-react';

export default function NotificationDetailsDrawer({
  activeNotification,
  setActiveNotification,
  handleMarkAsRead,
  onNavigate
}) {
  if (!activeNotification) return null;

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
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-250">
        {/* Drawer Header */}
        <div className="p-5 bg-[#002E23] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl">
              {getCategoryIcon(activeNotification.category)}
            </div>
            <div>
              <h3 className="text-sm font-extrabold">{activeNotification.title}</h3>
              <p className="text-[10px] text-emerald-300/80">Ref ID: {activeNotification.id}</p>
            </div>
          </div>
          <button
            onClick={() => setActiveNotification(null)}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase block">Priority Level</span>
              <div className="mt-1">{getPriorityBadge(activeNotification.priority)}</div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase block">Timestamp</span>
              <span className="font-bold text-slate-700 mt-1 block">{activeNotification.timestamp}</span>
            </div>
          </div>

          <div>
            <h4 className="font-extrabold text-slate-800 mb-1">Full Summary</h4>
            <p className="text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
              {activeNotification.description}
            </p>
          </div>

          {/* Related Entity Metadata */}
          {activeNotification.meta && (
            <div className="space-y-2">
              <h4 className="font-extrabold text-slate-800">Related Module Metadata</h4>
              <div className="bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-100 space-y-2">
                {Object.entries(activeNotification.meta).map(([key, val]) => (
                  <div key={key} className="flex justify-between items-center text-slate-700">
                    <span className="capitalize font-semibold text-slate-500">{key.replace(/([A-Z])/g, ' $1')}:</span>
                    <span className="font-bold text-slate-900">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Action */}
          <div className="space-y-2 pt-2">
            <h4 className="font-extrabold text-slate-800">Recommended Action</h4>
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 font-medium">
              {activeNotification.recommendedAction}
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
          <button
            onClick={() => handleMarkAsRead(activeNotification.id)}
            className="px-3.5 py-2.5 bg-slate-200 text-slate-800 font-bold rounded-xl text-xs hover:bg-slate-300 transition"
          >
            {activeNotification.isRead ? 'Mark Unread' : 'Mark as Read'}
          </button>

          <button
            onClick={() => {
              if (onNavigate && activeNotification.actionRoute) {
                onNavigate(activeNotification.actionRoute);
              }
              setActiveNotification(null);
            }}
            className="px-4 py-2.5 bg-[#00875A] text-white font-extrabold rounded-xl text-xs hover:bg-[#006C48] transition flex items-center gap-1.5 shadow-md shadow-emerald-700/20"
          >
            Go to Module <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}