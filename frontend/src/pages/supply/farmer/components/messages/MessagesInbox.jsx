import React from 'react';
import { Plus, Bell } from 'lucide-react';
import useChatLogic from './useChatLogic';

import ChatSidebar from './ChatSidebar';
import ChatWindow from './ChatWindow';
import CustomerPanel from './CustomerPanel';
import MessageModals from './MessageModals';

export default function MessagesInbox() {
  // All state and logic is abstracted into this custom hook
  const chatState = useChatLogic();

  return (
    <div className="space-y-6 relative">
      {/* Toast Alert */}
      {chatState.toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#002E23] text-emerald-300 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-in fade-in">
          <Bell size={16} /> <span>{chatState.toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Messages Hub</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage buyer inquiries and negotiations.</p>
        </div>
        <button className="px-4 py-2.5 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm">
          <Plus size={16} /> New Conversation
        </button>
      </div>

      {/* Main Layout Grid */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm grid grid-cols-1 lg:grid-cols-12 min-h-[680px] overflow-hidden">
        
        {/* Left Column: List */}
        <ChatSidebar 
          conversations={chatState.filteredConversations}
          activeId={chatState.activeConversationId}
          setActiveId={chatState.setActiveConversationId}
          searchQuery={chatState.searchQuery}
          setSearchQuery={chatState.setSearchQuery}
          filterTab={chatState.filterTab}
          setFilterTab={chatState.setFilterTab}
        />

        {/* Center Column: Chat */}
        <ChatWindow 
          activeConv={chatState.activeConv}
          isTyping={chatState.isTyping}
          messageInput={chatState.messageInput}
          setMessageInput={chatState.setMessageInput}
          handleSendMessage={chatState.handleSendMessage}
          showCustomerPanel={chatState.showCustomerPanel}
          setShowCustomerPanel={chatState.setShowCustomerPanel}
          toggleActions={{
            pin: chatState.togglePin,
            archive: chatState.toggleArchive
          }}
          modalTriggers={{
            quickReplies: () => chatState.setShowQuickReplies(true),
            shareProduct: () => chatState.setShowProductShareModal(true),
            attachDoc: () => chatState.setShowAttachmentModal(true)
          }}
        />

        {/* Right Column: CRM Panel */}
        {chatState.showCustomerPanel && (
          <CustomerPanel 
            customer={chatState.activeConv.customer}
            orderRef={chatState.activeConv.orderRef}
            priority={chatState.activeConv.priority}
            setPriority={chatState.setPriority}
          />
        )}
      </div>

      {/* Modals Portal */}
      <MessageModals 
        state={chatState} 
        setters={{
          setMessageInput: chatState.setMessageInput,
          setShowQuickReplies: chatState.setShowQuickReplies,
          setShowProductShareModal: chatState.setShowProductShareModal,
          setShowAttachmentModal: chatState.setShowAttachmentModal
        }} 
      />
    </div>
  );
}