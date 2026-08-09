import React from 'react';
import { Send, MapPin, BadgeCheck, MessageSquare } from 'lucide-react';

export default function ChatWindow({ activeConv, isTyping, messageInput, setMessageInput, onSend }) {
  if (!activeConv) {
    return (
      <div className="lg:col-span-8 flex flex-col items-center justify-center gap-2 p-8 text-slate-400 text-xs text-center">
        <MessageSquare size={28} className="opacity-50" />
        Select a conversation, or message a farmer from a product page.
      </div>
    );
  }

  const farm = activeConv.farm;

  return (
    <div className="lg:col-span-8 flex flex-col bg-white">
      <div className="p-4 border-b border-slate-200/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#00875A] text-white flex items-center justify-center font-bold text-sm shrink-0">
          {farm?.name?.[0] ?? 'F'}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="font-extrabold text-slate-800 text-sm truncate">{farm?.name ?? 'Farm'}</h3>
            {farm?.verified && <BadgeCheck size={14} className="text-emerald-600 shrink-0" />}
          </div>
          {farm?.location && (
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <MapPin size={11} /> {farm.location}
            </p>
          )}
        </div>
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/40">
        {activeConv.messages.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-10">
            Say hello — ask about stock, harvest dates, or delivery.
          </p>
        ) : (
          activeConv.messages.map((msg) => {
            const isCustomer = msg.sender === 'customer';
            return (
              <div key={msg.id} className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                    isCustomer
                      ? 'bg-[#00875A] text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none'
                  }`}
                >
                  <p className="leading-relaxed">{msg.text}</p>
                  <span className={`block text-[9px] mt-1 ${isCustomer ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })
        )}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200/80 rounded-2xl rounded-bl-none px-3.5 py-2.5 text-xs text-slate-400">
              {farm?.name ?? 'Farmer'} is typing...
            </div>
          </div>
        )}
      </div>

      <div className="p-3.5 border-t border-slate-200/80 bg-white flex items-center gap-2">
        <input
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSend();
          }}
          placeholder="Type a message..."
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />
        <button
          onClick={onSend}
          className="w-10 h-10 rounded-xl bg-[#00875A] hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm transition shrink-0"
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
