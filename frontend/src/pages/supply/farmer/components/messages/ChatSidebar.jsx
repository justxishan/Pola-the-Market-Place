import React from 'react';
import { Search, Pin, Archive, MessageSquare, CheckCheck, X } from 'lucide-react';

export default function ChatSidebar({
  conversations,
  activeId,
  setActiveId,
  searchQuery,
  setSearchQuery,
  filterTab,
  setFilterTab
}) {
  const tabs = ['All', 'Unread', 'Pinned', 'Archived'];

  return (
    <div className="lg:col-span-3 border-r border-slate-200/80 flex flex-col bg-slate-50/50">
      {/* Search & Header */}
      <div className="p-4 space-y-3 border-b border-slate-200/80 bg-white">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search buyer, order #, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter Badges */}
        <div className="flex gap-1 overflow-x-auto pb-1 text-[11px] font-bold">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                filterTab === tab
                  ? 'bg-[#002E23] text-emerald-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {conversations.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            <MessageSquare size={24} className="mx-auto mb-2 opacity-50" />
            No conversations match your query.
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeId;
            const lastMsg = conv.messages[conv.messages.length - 1];

            return (
              <button
                key={conv.id}
                onClick={() => setActiveId(conv.id)}
                className={`w-full p-3.5 text-left transition flex gap-3 items-start relative ${
                  isActive ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-white'
                }`}
              >
                <div className="relative shrink-0">
                  <img
                    src={conv.customer.avatar}
                    alt={conv.customer.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  />
                  {conv.online && (
                    <span className="w-3 h-3 bg-emerald-500 rounded-full border-2 border-white absolute bottom-0 right-0"></span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className="font-bold text-slate-800 text-xs truncate max-w-[120px]">
                      {conv.customer.name}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {lastMsg?.timestamp || ''}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 truncate">
                    {lastMsg?.text || 'No messages yet'}
                  </p>

                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="px-1.5 py-0.5 bg-slate-200/60 rounded text-[9px] font-mono text-slate-600 font-bold">
                      {conv.orderRef}
                    </span>
                    {conv.pinned && <Pin size={10} className="text-amber-500 fill-amber-500" />}
                    {conv.unread > 0 && (
                      <span className="ml-auto bg-emerald-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">
                        {conv.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}