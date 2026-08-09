import { useState, useMemo } from 'react';
import { farms } from '../../../data/marketplaceMockData';
import { initialConversations } from '../../../data/chatMockData';

export default function useChatLogic() {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeConversationId, setActiveConversationId] = useState(initialConversations[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const enriched = useMemo(
    () => conversations.map((c) => ({ ...c, farm: farms.find((f) => f.id === c.farmId) })),
    [conversations]
  );

  const activeConv = useMemo(
    () => enriched.find((c) => c.id === activeConversationId) || null,
    [enriched, activeConversationId]
  );

  const filteredConversations = useMemo(() => {
    return enriched.filter((c) => (c.farm?.name || '').toLowerCase().includes(searchQuery.toLowerCase()));
  }, [enriched, searchQuery]);

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unread || 0), 0),
    [conversations]
  );

  const openConversation = (id) => {
    setActiveConversationId(id);
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  // Opens the thread for a farm, creating it if this is the first message to them.
  const startConversation = (farmId) => {
    if (!farmId) return;
    const existing = conversations.find((c) => c.farmId === farmId);
    if (existing) {
      openConversation(existing.id);
      return;
    }
    const newConv = { id: `conv-${farmId}-${Date.now()}`, farmId, unread: 0, messages: [] };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newConv.id);
  };

  const handleSendMessage = () => {
    const text = messageInput.trim();
    if (!text || !activeConversationId) return;

    const newMsg = {
      id: `m${Date.now()}`,
      sender: 'customer',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversationId ? { ...c, messages: [...c.messages, newMsg], unread: 0 } : c
      )
    );
    setMessageInput('');

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const reply = {
        id: `m${Date.now() + 1}`,
        sender: 'farmer',
        text: 'Thanks for your message — we will get back to you shortly!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConversationId ? { ...c, messages: [...c.messages, reply] } : c))
      );
    }, 1500);
  };

  return {
    conversations: filteredConversations,
    activeConv,
    activeConversationId,
    openConversation,
    startConversation,
    searchQuery,
    setSearchQuery,
    messageInput,
    setMessageInput,
    handleSendMessage,
    isTyping,
    totalUnread,
  };
}
