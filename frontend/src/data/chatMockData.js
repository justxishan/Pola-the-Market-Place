// Flattened Chat/Message entities (chatId, farmId, customerId; messageId, chatId, sender, text, sentAt) —
// stored as one thread per farm since the portal is single-customer/mock-data driven.
export const initialConversations = [
  {
    id: 'conv-f1',
    farmId: 'f1',
    unread: 1,
    messages: [
      { id: 'm1', sender: 'farmer', text: 'Hi! Thanks for your recent order. Let us know if you need anything.', timestamp: '09:15 AM' },
      { id: 'm2', sender: 'customer', text: 'Hi! Is the Pure Ceylon Cinnamon back in stock this week?', timestamp: '09:20 AM' },
    ],
  },
  {
    id: 'conv-f2',
    farmId: 'f2',
    unread: 0,
    messages: [
      { id: 'm3', sender: 'customer', text: 'Are the carrots organic certified?', timestamp: 'Yesterday' },
      { id: 'm4', sender: 'farmer', text: 'Yes, certified organic since 2022! Fresh batch every Tuesday.', timestamp: 'Yesterday' },
    ],
  },
];
