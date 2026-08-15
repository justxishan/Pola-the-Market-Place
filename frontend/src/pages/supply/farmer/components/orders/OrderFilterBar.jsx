import React from 'react';
import { Search, Calendar, Download, CheckSquare, Printer, Truck, X } from 'lucide-react';

// Updated in Batch 1 (Frontend Wiring Plan). Status tabs now match the six
// real backend statuses instead of the invented ones the mock version had
// (Accepted/Packed/Ready for Pickup/Completed/Returned/Refunded).
const STATUS_TABS = ['All Orders', 'Placed', 'Confirmed', 'Preparing', 'OutForDelivery', 'Delivered', 'Cancelled'];

const STATUS_TAB_LABELS = {
  'All Orders': 'All Orders',
  Placed: 'Placed',
  Confirmed: 'Confirmed',
  Preparing: 'Preparing',
  OutForDelivery: 'Out for Delivery',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
};

export default function OrderFilterBar({
  searchQuery, setSearchQuery,
  activeStatusTab, setActiveStatusTab,
  dateRange, setDateRange,
  selectedOrdersCount,
  onAcceptAllNew,
  onPrintDaily,
  onExport,
  onBulkStatusUpdate
}) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      {/* Top Controls Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search Order ID, Customer, Contact or Product..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs text-slate-600">
            <Calendar size={14} className="text-slate-400" />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="bg-transparent focus:outline-none text-[11px] font-semibold"
            />
            <span className="text-slate-300">-</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="bg-transparent focus:outline-none text-[11px] font-semibold"
            />
          </div>

          <button
            onClick={onAcceptAllNew}
            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0"
          >
            <CheckSquare size={14} /> Confirm All New
          </button>

          <button
            onClick={onPrintDaily}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0"
          >
            <Printer size={14} /> Print Summary
          </button>

          <button
            onClick={onExport}
            className="px-3 py-2 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0 shadow-sm"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Bulk Action Strip — no "Bulk Reject" here on purpose: rejecting
         requires a reason per order (see OrderRejectModal.jsx), which
         doesn't fit a single bulk click. */}
      {selectedOrdersCount > 0 && (
        <div className="bg-emerald-900 text-white p-3 rounded-xl flex items-center justify-between text-xs animate-in fade-in duration-200">
          <span className="font-semibold">{selectedOrdersCount} orders selected</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onBulkStatusUpdate('Confirmed')}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-bold"
            >
              Bulk Confirm
            </button>
            <button
              onClick={() => onBulkStatusUpdate('Preparing')}
              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 rounded-lg font-bold"
            >
              Mark Preparing
            </button>
            <button
              onClick={() => onBulkStatusUpdate('OutForDelivery')}
              className="px-2.5 py-1 bg-teal-600 hover:bg-teal-500 rounded-lg font-bold flex items-center gap-1"
            >
              <Truck size={12} /> Dispatch
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-1 overflow-x-auto pb-1 border-t border-slate-100 pt-3">
        {STATUS_TABS.map((tab) => {
          const isActive = activeStatusTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveStatusTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#002E23] text-emerald-300 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {STATUS_TAB_LABELS[tab]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
