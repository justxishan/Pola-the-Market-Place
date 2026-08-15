import API from './axios';

// Batch 0 (Frontend Wiring Plan) — backs Batch 5 (useChatLogic.js, ChatSidebar.jsx,
// ChatWindow.jsx). Mirrors backend Batch 6 (Customer Messaging). REST + polling for
// now — no Socket.io yet, per the backend plan's note that real-time delivery is a
// later upgrade. Callers should poll fetchConversations/fetchMessages on an interval.

export const fetchConversations = async () => {
  const { data } = await API.get('/farmers/conversations');
  return data; // list sorted by lastMessageAt
};

export const fetchMessages = async (conversationId, params = {}) => {
  const { data } = await API.get(`/farmers/conversations/${conversationId}/messages`, { params });
  return data; // paginated thread: { items, total, page, pages }
};

export const sendMessage = async (conversationId, body) => {
  const { data } = await API.post(`/farmers/conversations/${conversationId}/messages`, { body });
  return data.message || data;
};

export const markConversationRead = async (conversationId) => {
  const { data } = await API.patch(`/farmers/conversations/${conversationId}/read`);
  return data;
};
