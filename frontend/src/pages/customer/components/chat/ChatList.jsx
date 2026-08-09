import React from 'react';
import { Search, MessageSquare } from 'lucide-react';

export default function ChatList({ conversations, activeConversationId, onSelect, searchQuery, setSearchQuery }) {
  return (
    <div className="lg:col-span-4 border-r border-slate-200/80 flex flex-col bg-slate-50/50">
      <div className="p-3.5 border-b border-slate-200/80 bg-white">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search farms..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {conversations.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            <MessageSquare size={22} className="mx-auto mb-2 opacity-50" />
            No conversations yet.
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            const lastMsg = conv.messages[conv.messages.length - 1];
            return (
              <button
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={`w-full p-3.5 text-left flex gap-3 items-start transition ${
                  isActive ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-white'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-[#00875A] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {conv.farm?.name?.[0] ?? 'F'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="font-bold text-slate-800 text-xs truncate">{conv.farm?.name ?? 'Farm'}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">{lastMsg?.timestamp || ''}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{lastMsg?.text || 'No messages yet'}</p>
                </div>
                {conv.unread > 0 && (
                  <span className="bg-emerald-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0">
                    {conv.unread}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
