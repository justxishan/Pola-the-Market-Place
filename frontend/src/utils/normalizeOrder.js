// Bridges the real backend Order/OrderItem documents to the shape
// OrderHistory.jsx / OrderTracking.jsx / OrderStatusTimeline.jsx already
// expect (previously satisfied only by CartContext's session-only mock
// orders). Mirrors the pattern already used for products in useProducts.js
// and CartContext.jsx's normalize().
//
// Known gaps, intentionally left as-is:
//   - deliveryZone: there's no structured zone field on Order today
//     (Checkout.jsx currently stuffs it into the free-text `notes` field).
//     We fall back to the delivery address's district for display.

const STATUS_MAP = {
  Placed: 'placed',
  Confirmed: 'confirmed',
  Preparing: 'preparing',
  OutForDelivery: 'out-for-delivery',
  Delivered: 'delivered',
  Cancelled: 'cancelled',
};

const PAYMENT_METHOD_MAP = {
  COD: 'cod',
  Card: 'card',
};

const formatAddress = (addr) => {
  if (!addr) return '';
  return `${addr.street}, ${addr.city}, ${addr.district}, ${addr.province} ${addr.postalCode}`;
};

// Short, human-friendly display code since the backend has no orderNumber
// field — just the Mongo _id. Not stored anywhere, purely a display label.
const displayCode = (id) => `POLA-${String(id).slice(-6).toUpperCase()}`;

export const normalizeOrder = (order) => {
  if (!order) return null;

  const items = order.items || [];

  return {
    id: order._id,
    displayCode: displayCode(order._id),
    status: STATUS_MAP[order.orderStatus] || order.orderStatus,
    total: order.totalAmount,
    placedAt: order.createdAt,
    address: formatAddress(order.deliveryAddress),
    deliveryZone: order.deliveryAddress?.district || '',
    paymentMethod: PAYMENT_METHOD_MAP[order.paymentMethod] || 'cod',
    notes: order.notes,
    cancelReason: order.cancelReason,
    cancelledAt: order.cancelledAt,
    // Phase 2 / Step 2.1: every order now belongs to exactly one farmer
    // (see backend/models/Order.js ADR). checkoutGroupId links orders
    // placed together in one checkout; siblingOrderIds (only present on
    // the GET /orders/:id response, not the list) lets OrderTracking show
    // "this checkout also created N other order(s)".
    farmerId: order.farmerId,
    checkoutGroupId: order.checkoutGroupId,
    siblingOrderIds: order.siblingOrderIds || [],
    lines: items.map((item) => ({
      productId: item.productId,
      farmerId: item.farmerId,
      qty: item.quantity,
      lineTotal: item.subtotal,
      // Minimal product stand-in from the OrderItem snapshot — full product
      // details (image, live price) aren't needed for order history/tracking.
      // "Review this product" / "open product" actions use productId to
      // navigate; wiring that fully is Step 6 (Reviews) territory.
      product: {
        id: item.productId,
        name: item.productName,
      },
    })),
  };
};
