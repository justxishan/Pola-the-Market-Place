import React from 'react';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';

export default function MessagesPage({ chat }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-slate-900">Messages</h1>
      <div className="grid lg:grid-cols-12 bg-white/90 border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm h-[70vh]">
        <ChatList
          conversations={chat.conversations}
          activeConversationId={chat.activeConversationId}
          onSelect={chat.openConversation}
          searchQuery={chat.searchQuery}
          setSearchQuery={chat.setSearchQuery}
        />
        <ChatWindow
          activeConv={chat.activeConv}
          isTyping={chat.isTyping}
          messageInput={chat.messageInput}
          setMessageInput={chat.setMessageInput}
          onSend={chat.handleSendMessage}
        />
      </div>
    </div>
  );
}
