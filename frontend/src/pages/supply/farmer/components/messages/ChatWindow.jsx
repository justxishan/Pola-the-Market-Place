import React from 'react';
import { Send, Pin, Archive, Zap, Sprout, CheckCheck, UserCheck } from 'lucide-react';

export default function ChatWindow({
  activeConv,
  sending,
  sendError,
  messageInput,
  setMessageInput,
  handleSendMessage,
  showCustomerPanel,
  setShowCustomerPanel,
  toggleActions,
  modalTriggers
}) {
  if (!activeConv) {
    return (
      <div className="lg:col-span-9 flex items-center justify-center p-8 text-slate-400 text-xs">
        Select a conversation to start messaging.
      </div>
    );
  }

  const gridSpan = showCustomerPanel ? 'lg:col-span-6' : 'lg:col-span-9';

  return (
    <div className={`${gridSpan} flex flex-col bg-white border-r border-slate-200/80`}>
      {/* Active Conversation Header */}
      <div className="p-4 bg-white border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#00875A] text-white flex items-center justify-center font-bold text-xs border border-emerald-700/20">
            {activeConv.customer.initials}
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">{activeConv.customer.name}</h3>
            {(activeConv.productName || activeConv.orderId) && (
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                {activeConv.productName && <span>{activeConv.productName}</span>}
                {activeConv.productName && activeConv.orderId && <span>•</span>}
                {activeConv.orderId && (
                  <span className="font-mono text-emerald-700 font-bold">Order #{String(activeConv.orderId).slice(-6)}</span>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Quick Toolbar */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => toggleActions.pin(activeConv.id)}
            className={`p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition ${activeConv.pinned ? 'text-amber-500 bg-amber-50' : ''}`}
            title="Pin Conversation"
          >
            <Pin size={16} />
          </button>
          <button
            onClick={() => toggleActions.archive(activeConv.id)}
            className={`p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition ${activeConv.archived ? 'text-blue-500 bg-blue-50' : ''}`}
            title="Archive Conversation"
          >
            <Archive size={16} />
          </button>
          <button
            onClick={() => setShowCustomerPanel(!showCustomerPanel)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1 transition"
          >
            <UserCheck size={14} /> CRM
          </button>
        </div>
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/40 text-xs">
        {activeConv.messages.length === 0 ? (
          <p className="text-center text-slate-400 text-xs py-8">No messages in this thread yet.</p>
        ) : (
          activeConv.messages.map((msg) => {
            const isFarmer = msg.sender === 'farmer';
            return (
              <div key={msg.id} className={`flex ${isFarmer ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl p-3.5 shadow-sm space-y-1.5 ${
                    isFarmer
                      ? 'bg-[#002E23] text-emerald-100 rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none'
                  }`}
                >
                  <p className="leading-relaxed text-xs whitespace-pre-wrap">{msg.text}</p>

                  <div className={`flex items-center gap-1 justify-end text-[9px] ${isFarmer ? 'text-emerald-400/80' : 'text-slate-400'}`}>
                    <span>{msg.timestamp}</span>
                    {isFarmer && <CheckCheck size={12} className="text-emerald-400" />}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Toolbar & Field */}
      <div className="p-3 bg-white border-t border-slate-200/80 space-y-2">
        {sendError && (
          <div className="px-3 py-2 bg-red-50 border border-red-200 text-red-700 text-[11px] rounded-xl font-medium">
            {sendError}
          </div>
        )}
        <div className="flex items-center gap-2">
          <button
            onClick={modalTriggers.quickReplies}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition"
          >
            <Zap size={14} className="text-amber-500" /> Quick Reply
          </button>
          <button
            onClick={modalTriggers.shareProduct}
            className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1 transition"
          >
            <Sprout size={14} className="text-emerald-600" /> Share Crop Card
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            placeholder="Type your message, offer, or dispatch notice..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            disabled={sending}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sending || !messageInput.trim()}
            className="px-5 py-2.5 bg-[#00875A] hover:bg-[#006C48] disabled:opacity-50 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm"
          >
            <Send size={15} /> {sending ? 'Sending…' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}
