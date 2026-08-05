import { useState, useMemo } from 'react';

const initialConversations = [
  {
    id: 'conv-1',
    customer: {
      name: 'Keells Supermarket Colombo',
      email: 'purchasing@keells.lk',
      phone: '+94 11 234 5678',
      district: 'Colombo',
      address: 'No. 112, Union Place, Colombo 02',
      totalSpent: 480000,
      totalOrders: 14,
      loyaltyLevel: 'Platinum',
      rating: 5.0,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    },
    orderRef: 'ORD-8921',
    priority: 'High',
    pinned: true,
    archived: false,
    unread: 2,
    online: true,
    category: 'Negotiations',
    messages: [
      { id: 'm1', sender: 'buyer', text: 'Good morning Janaka! We need 200kg Red Onions for our Colombo outlets by tomorrow.', timestamp: '09:15 AM' },
      { id: 'm2', sender: 'farmer', text: 'Good morning! Yes, our Red Onions are fresh harvested. Price is LKR 320/kg.', timestamp: '09:18 AM' },
      { id: 'm3', sender: 'buyer', text: 'Can you offer a bulk discount if we also add 100kg Samba Rice to the order?', timestamp: '09:22 AM' }
    ]
  },
  {
    id: 'conv-2',
    customer: {
      name: 'Saman Wholesale Store',
      email: 'saman@wholesaledambulla.lk',
      phone: '+94 77 987 6543',
      district: 'Dambulla',
      address: 'Economic Center Lot 14, Dambulla',
      totalSpent: 220000,
      totalOrders: 8,
      loyaltyLevel: 'Gold',
      rating: 4.8,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    },
    orderRef: 'ORD-8918',
    priority: 'Normal',
    pinned: false,
    archived: false,
    unread: 0,
    online: false,
    category: 'Logistics',
    messages: [
      { id: 'm10', sender: 'buyer', text: 'Driver is arriving at Dambulla farm lot at 3 PM today.', timestamp: 'Yesterday 02:10 PM' },
      { id: 'm11', sender: 'farmer', text: 'Noted Saman! The 500kg Samba Rice bags are packed and staged.', timestamp: 'Yesterday 02:25 PM' }
    ]
  },
  {
    id: 'conv-3',
    customer: {
      name: 'Fresh Veggies Kandy',
      email: 'info@freshkandy.lk',
      phone: '+94 81 223 9900',
      district: 'Kandy',
      address: 'Peradeniya Road, Kandy',
      totalSpent: 44300,
      totalOrders: 1,
      loyaltyLevel: 'Bronze',
      rating: 4.5,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
    },
    orderRef: 'ORD-8902',
    priority: 'Low',
    pinned: false,
    archived: false,
    unread: 0,
    online: true,
    category: 'Inquiry',
    messages: [
      { id: 'm20', sender: 'buyer', text: 'The Nuwara Eliya Carrot delivery received in great quality. Thank you!', timestamp: '02 Aug 2026' }
    ]
  }
];

export default function useChatLogic() {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeConversationId, setActiveConversationId] = useState('conv-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('All'); // All | Unread | Pinned | Archived
  const [messageInput, setMessageInput] = useState('');
  const [showCustomerPanel, setShowCustomerPanel] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Modals state
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showProductShareModal, setShowProductShareModal] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const activeConv = useMemo(() => {
    return conversations.find(c => c.id === activeConversationId) || conversations[0];
  }, [conversations, activeConversationId]);

  const filteredConversations = useMemo(() => {
    return conversations.filter(conv => {
      const matchSearch =
        conv.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.orderRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.customer.district.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchSearch) return false;

      if (filterTab === 'Unread') return conv.unread > 0 && !conv.archived;
      if (filterTab === 'Pinned') return conv.pinned && !conv.archived;
      if (filterTab === 'Archived') return conv.archived;
      return !conv.archived;
    });
  }, [conversations, searchQuery, filterTab]);

  const handleSendMessage = (customText = null, productCard = null) => {
    const textToSend = customText || messageInput;
    if (!textToSend.trim() && !productCard) return;

    const newMsg = {
      id: Date.now().toString(),
      sender: 'farmer',
      text: textToSend,
      productCard: productCard || null,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConversations(prev =>
      prev.map(c => {
        if (c.id === activeConversationId) {
          return {
            ...c,
            messages: [...c.messages, newMsg],
            unread: 0
          };
        }
        return c;
      })
    );

    setMessageInput('');

    // Simulate buyer auto-reply after 1.5 seconds
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const replyMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'buyer',
        text: 'Thank you Janaka! We have updated our purchase invoice accordingly.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setConversations(prev =>
        prev.map(c => {
          if (c.id === activeConversationId) {
            return {
              ...c,
              messages: [...c.messages, replyMsg]
            };
          }
          return c;
        })
      );
    }, 1800);
  };

  const togglePin = (id) => {
    setConversations(prev =>
      prev.map(c => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
    showToast('Conversation pin updated.');
  };

  const toggleArchive = (id) => {
    setConversations(prev =>
      prev.map(c => (c.id === id ? { ...c, archived: !c.archived } : c))
    );
    showToast('Conversation archive state changed.');
  };

  const setPriority = (newPriority) => {
    setConversations(prev =>
      prev.map(c => (c.id === activeConversationId ? { ...c, priority: newPriority } : c))
    );
    showToast(`Priority set to ${newPriority}`);
  };

  return {
    conversations,
    activeConversationId,
    setActiveConversationId,
    searchQuery,
    setSearchQuery,
    filterTab,
    setFilterTab,
    filteredConversations,
    activeConv,
    isTyping,
    messageInput,
    setMessageInput,
    handleSendMessage,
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
    showAttachmentModal,
    setShowAttachmentModal
  };
}