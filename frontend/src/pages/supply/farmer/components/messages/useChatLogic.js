import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  fetchConversations,
  fetchMessages,
  sendMessage as sendMessageApi,
  markConversationRead,
} from '../../../../../api/messages';
import { fetchMyProducts } from '../../../../../api/products';

// Batch 5 (Frontend Wiring Plan) — Customer Messaging.
//
// A few things the mock data assumed that backend/models/Conversation.js
// and backend/models/Message.js simply don't have, so this hook (and the
// components below it) trim rather than fake them:
//   - No pinned/archived/priority fields on Conversation — kept as
//     client-only UI state (not persisted, resets on refresh), same
//     pattern as the notifications hook's archive/delete.
//   - No online-presence field — dropped, needs real-time infra (Socket.io
//     is explicitly a later upgrade per the backend plan).
//   - No avatar/email/phone/address/district/totalSpent/totalOrders/
//     loyaltyLevel on the populated customer — the endpoint only returns
//     the customer's name. CustomerPanel is trimmed to match.
//   - No `unreadCount`/last-message-preview field on the Conversation list
//     endpoint — computed here by fetching each conversation's messages
//     (capped page) right after the list loads, same fan-out precedent as
//     CustomerReviewsSection.jsx (Batch 4). Fine at this scale; a real
//     "conversation preview" field on the list endpoint would replace it.
//   - Message.body is plain text only (no structured attachment/productCard
//     field) — "Share Crop Card" now sends a real formatted text message
//     instead of rendering a special card that wouldn't survive a refresh.
//   - Conversation creation is explicitly out of scope for this backend
//     batch (see the model's own comment) — "New Conversation" surfaces
//     that instead of faking a thread that goes nowhere.

const POLL_INTERVAL_MS = 12000;

const getInitials = (name) =>
  (name || 'PC')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

const formatTimestamp = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }
  return date.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
};

const toMessageUiShape = (m) => ({
  id: m._id,
  sender: m.senderRole === 'Farmer' ? 'farmer' : 'buyer',
  text: m.body,
  timestamp: formatTimestamp(m.createdAt),
  readAt: m.readAt,
});

// Merges a raw Conversation doc with its fetched messages into the flat
// shape ChatSidebar/ChatWindow/CustomerPanel expect. `pinned`/`archived`/
// `priority` come from the previous UI-shape object (if any) so a poll
// refresh doesn't stomp on client-only state the farmer just set.
const toUiShape = (conv, messages, prev) => {
  const name =
    [conv.customerId?.userId?.firstName, conv.customerId?.userId?.lastName]
      .filter(Boolean)
      .join(' ') || 'Pola Customer';

  const uiMessages = (messages || []).map(toMessageUiShape);
  const lastMsg = uiMessages[uiMessages.length - 1];

  return {
    id: conv._id,
    customer: {
      name,
      initials: getInitials(name),
    },
    productName: conv.productId?.productName || null,
    orderId: conv.orderId || null,
    lastMessageAt: conv.lastMessageAt,
    lastMessagePreview: lastMsg?.text || 'No messages yet',
    lastMessageTimestamp: lastMsg?.timestamp || '',
    messages: uiMessages,
    unreadCount: (messages || []).filter((m) => m.senderRole === 'Customer' && !m.readAt).length,
    // Client-only — no backing field on Conversation (see note above).
    pinned: prev?.pinned ?? false,
    archived: prev?.archived ?? false,
    priority: prev?.priority ?? 'Normal',
  };
};

export default function useChatLogic() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [sendError, setSendError] = useState('');

  const [activeConversationId, setActiveConversationId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('All'); // All | Unread | Pinned | Archived
  const [messageInput, setMessageInput] = useState('');
  const [showCustomerPanel, setShowCustomerPanel] = useState(true);
  const [sending, setSending] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [products, setProducts] = useState([]);

  // Modals state
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showProductShareModal, setShowProductShareModal] = useState(false);

  const conversationsRef = useRef(conversations);
  conversationsRef.current = conversations;
  const activeConversationIdRef = useRef(activeConversationId);
  activeConversationIdRef.current = activeConversationId;

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Loads the conversation list, then fans out one fetchMessages call per
  // conversation (see the note at the top of this file). `silent` skips the
  // full-page loading spinner for background polls.
  const loadConversations = useCallback((silent = false) => {
    if (!silent) setLoading(true);
    setLoadError('');

    return fetchConversations()
      .then((convs) =>
        Promise.all(
          convs.map((conv) =>
            fetchMessages(conv._id, { limit: 30 })
              .then((result) => ({ conv, messages: result.items || [] }))
              .catch(() => ({ conv, messages: [] }))
          )
        )
      )
      .then((pairs) => {
        const prevById = new Map(conversationsRef.current.map((c) => [c.id, c]));
        const mapped = pairs.map(({ conv, messages }) =>
          toUiShape(conv, messages, prevById.get(conv._id))
        );
        setConversations(mapped);
        // Keep the active thread selected if it still exists; otherwise
        // default to the most recently active conversation.
        setActiveConversationId((prevId) => {
          if (prevId && mapped.some((c) => c.id === prevId)) return prevId;
          return mapped[0]?.id ?? null;
        });
      })
      .catch((err) => {
        setLoadError(err.response?.data?.message || 'Could not load conversations');
      })
      .finally(() => {
        if (!silent) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadConversations();
    fetchMyProducts()
      .then(setProducts)
      .catch(() => setProducts([]));
  }, [loadConversations]);

  // Polling — no Socket.io yet (backend Batch 6's own note). Re-fetches the
  // conversation list (for previews/unread on other threads) on an
  // interval; cleared on unmount.
  useEffect(() => {
    const interval = setInterval(() => {
      loadConversations(true);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [loadConversations]);

  const activeConv = useMemo(() => {
    return conversations.find((c) => c.id === activeConversationId) || null;
  }, [conversations, activeConversationId]);

  const filteredConversations = useMemo(() => {
    return conversations.filter((conv) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        conv.customer.name.toLowerCase().includes(q) ||
        (conv.productName || '').toLowerCase().includes(q);

      if (!matchSearch) return false;

      if (filterTab === 'Unread') return conv.unreadCount > 0 && !conv.archived;
      if (filterTab === 'Pinned') return conv.pinned && !conv.archived;
      if (filterTab === 'Archived') return conv.archived;
      return !conv.archived;
    }).sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));
  }, [conversations, searchQuery, filterTab]);

  // Marks the thread read on the server (only the customer's messages, per
  // markConversationRead) and clears the local unread badge — called
  // whenever a thread is opened.
  const openConversation = (id) => {
    setActiveConversationId(id);
    const conv = conversationsRef.current.find((c) => c.id === id);
    if (conv && conv.unreadCount > 0) {
      markConversationRead(id)
        .then(() => {
          setConversations((prev) =>
            prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
          );
        })
        .catch(() => {
          // Non-fatal — the badge just won't clear until the next poll.
        });
    }
  };

  const handleSendMessage = (customText = null) => {
    const body = (customText || messageInput).trim();
    const conversationId = activeConversationIdRef.current;
    if (!body || !conversationId) return;

    setSendError('');
    setSending(true);
    sendMessageApi(conversationId, body)
      .then((message) => {
        const uiMessage = toMessageUiShape(message);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [...c.messages, uiMessage],
                  lastMessageAt: message.createdAt,
                  lastMessagePreview: uiMessage.text,
                  lastMessageTimestamp: uiMessage.timestamp,
                }
              : c
          )
        );
        setMessageInput('');
      })
      .catch((err) => {
        setSendError(err.response?.data?.message || 'Failed to send message');
      })
      .finally(() => setSending(false));
  };

  // Sends a plain-text summary of the product — Message.body is a plain
  // string (no structured attachment field on the backend model), so a
  // dedicated "card" bubble wouldn't survive a refresh; this keeps what's
  // sent and what's later displayed consistent.
  const handleShareProduct = (product) => {
    const text = `Shared product offer: ${product.productName} — LKR ${product.unitPrice}/${product.unit || 'kg'}, ${product.quantityAvailable} ${product.unit || 'kg'} available.`;
    handleSendMessage(text);
    setShowProductShareModal(false);
  };

  // No backend field for either — client-only, resets on refresh (flagged
  // in the file-level comment above rather than persisted silently).
  const togglePin = (id) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
    showToast('Conversation pin updated (not saved to server — no backend field yet).');
  };

  const toggleArchive = (id) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, archived: !c.archived } : c))
    );
    showToast('Conversation archive state changed (not saved to server — no backend field yet).');
  };

  const setPriority = (newPriority) => {
    const id = activeConversationIdRef.current;
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, priority: newPriority } : c))
    );
    showToast(`Priority set to ${newPriority} (not saved to server — no backend field yet).`);
  };

  // Conversation creation is out of scope for this backend batch (see
  // Conversation.js's own comment: threads are customer-initiated). Rather
  // than faking a new thread that has nowhere to send, this just says so.
  const handleNewConversationRequest = () => {
    showToast('New conversations are started by the customer — nothing to create here yet.');
  };

  return {
    conversations,
    loading,
    loadError,
    sendError,
    reloadConversations: () => loadConversations(),
    activeConversationId,
    setActiveConversationId: openConversation,
    searchQuery,
    setSearchQuery,
    filterTab,
    setFilterTab,
    filteredConversations,
    activeConv,
    sending,
    messageInput,
    setMessageInput,
    handleSendMessage,
    handleShareProduct,
    handleNewConversationRequest,
    products,
    showCustomerPanel,
    setShowCustomerPanel,
    togglePin,
    toggleArchive,
    setPriority,
    toastMessage,
    showQuickReplies,
    setShowQuickReplies,
    showProductShareModal,
    setShowProductShareModal,
  };
}
