// Notification (notificationId, customerId, type, title, message, relatedOrderId, isRead, createdAt)
// type: 'order' | 'promo' | 'chat' | 'system'
export const initialNotifications = [
  {
    id: 'n1',
    type: 'order',
    title: 'Order Shipped',
    message: 'Your order POLA-118820 is on its way to you.',
    relatedOrderId: 'POLA-118820',
    isRead: false,
    createdAt: '2026-08-09T08:10:00',
  },
  {
    id: 'n2',
    type: 'chat',
    title: 'New message from Green Valley Farm',
    message: 'Sure, we can hold 5kg of tomatoes for your Saturday pickup.',
    isRead: false,
    createdAt: '2026-08-09T07:42:00',
  },
  {
    id: 'n3',
    type: 'promo',
    title: 'Weekend Harvest Sale',
    message: '10% off all organic vegetables until Sunday midnight.',
    isRead: false,
    createdAt: '2026-08-08T18:00:00',
  },
  {
    id: 'n4',
    type: 'order',
    title: 'Order Delivered',
    message: 'Your order POLA-990214 was delivered. Tell us how it went!',
    relatedOrderId: 'POLA-990214',
    isRead: true,
    createdAt: '2026-08-07T13:20:00',
  },
  {
    id: 'n5',
    type: 'system',
    title: 'Welcome to POLA',
    message: 'Complete your profile and add a delivery address to check out faster.',
    isRead: true,
    createdAt: '2026-08-05T09:00:00',
  },
];
