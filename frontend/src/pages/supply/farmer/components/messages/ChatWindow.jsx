import React from 'react';
import {
  Send, Pin, Archive, Zap, Sprout, Paperclip, Phone, MoreVertical, CheckCheck, UserCheck, ShieldCheck
} from 'lucide-react';

export default function ChatWindow({
  activeConv,
  isTyping,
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
          <img
            src={activeConv.customer.avatar}
            alt={activeConv.customer.name}
            className="w-10 h-10 rounded-full object-cover border border-emerald-200"
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-slate-800 text-sm">{activeConv.customer.name}</h3>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md text-[10px] font-bold">
                {activeConv.customer.loyaltyLevel} VIP
              </span>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <span>{activeConv.customer.district}, Sri Lanka</span>
              <span>•</span>
              <span className="font-mono text-emerald-700 font-bold">{activeConv.orderRef}</span>
            </p>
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
        {activeConv.messages.map((msg) => {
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
                <p className="leading-relaxed text-xs">{msg.text}</p>

                {/* Optional Product Card Attachment */}
                {msg.productCard && (
                  <div className="mt-2 p-3 bg-emerald-950/40 rounded-xl border border-emerald-500/30 text-white space-y-1">
                    <span className="text-[10px] font-bold uppercase text-emerald-400 block">Shared Product Spec</span>
                    <p className="font-extrabold text-xs">{msg.productCard.name}</p>
                    <p className="text-[11px]">Price: LKR {msg.productCard.price} / kg • Stock: {msg.productCard.stock}</p>
                  </div>
                )}

                <div className={`flex items-center gap-1 justify-end text-[9px] ${isFarmer ? 'text-emerald-400/80' : 'text-slate-400'}`}>
                  <span>{msg.timestamp}</span>
                  {isFarmer && <CheckCheck size={12} className="text-emerald-400" />}
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl p-3 text-slate-400 text-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.4s]"></span>
              <span className="text-[10px] italic">Buyer is typing...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Toolbar & Field */}
      <div className="p-3 bg-white border-t border-slate-200/80 space-y-2">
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
          <button
            onClick={modalTriggers.attachDoc}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition"
          >
            <Paperclip size={14} /> Attach Invoice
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
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm"
          >
            <Send size={15} /> Send
          </button>
        </form>
      </div>
    </div>
  );
}