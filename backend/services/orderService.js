const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const InventoryLog = require('../models/InventoryLog');
const notificationService = require('./notificationService');
const { badRequest, notFound } = require('../utils/httpErrors');
const { getFarmerOrThrow, getCustomerOrThrow } = require('../utils/ownership');

// Only these statuses are still cancellable by the customer — matches
// frontend's cancellableOrderStatuses in marketplaceMockData.js (kept in
// sync manually since the frontend uses lowercase-hyphen ids and this uses
// the backend's PascalCase enum).
const CANCELLABLE_STATUSES = ['Placed', 'Confirmed'];

// Batch 2 — shared status-transition guard. Every farmer-facing lifecycle
// endpoint below (confirm/reject/prepare/dispatch) runs its target status
// through assertValidTransition() first, so an illegal jump (e.g. trying to
// dispatch a still-Placed order) 400s instead of silently succeeding.
// Customer-side cancelOrder deliberately does NOT go through this map — it
// has its own, slightly different rule (CANCELLABLE_STATUSES) since a
// customer can only cancel, never advance, an order.
const STATUS_TRANSITIONS = {
  Placed: ['Confirmed', 'Cancelled'],
  Confirmed: ['Preparing', 'Cancelled'],
  Preparing: ['OutForDelivery'],
  OutForDelivery: [],
  Delivered: [],
  Cancelled: []
};

function assertValidTransition(fromStatus, toStatus) {
  const allowed = STATUS_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) {
    throw badRequest(`Cannot move an order from '${fromStatus}' to '${toStatus}'`);
  }
}

// Shared internal helper — restocks every item on an order. Used by both
// the customer's cancelOrder and the farmer's rejectOrder, so the
// restock-on-cancellation logic only lives in one place.
//
// Batch 3 / item 3 (retrofit): also writes one InventoryLog entry per item,
// reason 'cancellation' — this is what makes a cancelled/rejected order's
// stock movement show up in the farmer's audit trail
// (productService.getInventoryLogs), same as a manual adjustment does.
// Uses findOneAndUpdate (not updateOne) so the post-restock quantity is
// available to log without a second round trip.
async function restockOrderItems(orderId, session) {
  const items = await OrderItem.find({ orderId }).session(session);
  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.productId },
      { $inc: { quantityAvailable: item.quantity } },
      { new: true, session }
    );
    if (updated) {
      await InventoryLog.create([{
        productId: item.productId,
        farmerId: item.farmerId,
        change: item.quantity,
        reason: 'cancellation',
        resultingQuantity: updated.quantityAvailable
      }], { session });
    }
  }
  return items;
}

// Shared internal helper — fires a best-effort 'order' notification at the
// customer who owns `order`. order.customerId is a Customer._id, but
// Notification is keyed on User._id, so this looks the User up via the
// Customer doc first. Never throws — a notification failure must not fail
// the status-change request that triggered it.
async function notifyCustomer(order, title, message) {
  try {
    const customer = await Customer.findById(order.customerId);
    if (!customer) return;
    await notificationService.createNotification(customer.userId, {
      type: 'order',
      title,
      message,
      relatedOrderId: order._id
    });
  } catch (err) {
    console.error(`Failed to create '${title}' notification:`, err.message);
  }
}

// Phase 2 / Step 2.1: a cart can contain items from multiple farmers, but
// (per the ADR in models/Order.js) each Order belongs to exactly one
// farmer. placeOrder groups the cart by farmerId and creates one Order +
// its OrderItems per farmer, all sharing one checkoutGroupId. Returns an
// array of orders (length 1 for a single-farmer cart, N for an N-farmer
// cart) — callers must handle an array, not a single order, even when they
// expect it to usually contain just one.
//
// BUG FIX (carried over): stock decrements + Order/OrderItem writes for the
// WHOLE checkout (every farmer's split) happen inside one Mongoose
// transaction, same reasoning as before — if anything fails partway
// (including for a later farmer's group), everything already written in
// this checkout is rolled back together rather than leaving some farmers'
// orders placed and others not.
exports.placeOrder = async (userId, { items, deliveryAddress, paymentMethod, notes }) => {
  const customer = await getCustomerOrThrow(userId);

  const session = await mongoose.startSession();
  try {
    let createdOrders = [];

    await session.withTransaction(async () => {
      const resolvedItems = [];

      for (const { productId, quantity } of items) {
        const product = await Product.findById(productId).session(session);
        if (!product) throw badRequest(`Product ${productId} not found`);
        if (product.status !== 'Active') throw badRequest(`${product.productName} is not available`);

        // Atomic stock check-and-decrement: only succeeds if enough stock exists,
        // preventing overselling under concurrent orders.
        const updated = await Product.findOneAndUpdate(
          { _id: productId, quantityAvailable: { $gte: quantity } },
          { $inc: { quantityAvailable: -quantity } },
          { new: true, session }
        );
        if (!updated) throw badRequest(`Not enough stock for ${product.productName}`);

        // Batch 3 / item 3 (retrofit): log this decrement in the same
        // audit trail manual adjustments use, reason 'order'.
        await InventoryLog.create([{
          productId,
          farmerId: product.farmerId,
          change: -quantity,
          reason: 'order',
          resultingQuantity: updated.quantityAvailable
        }], { session });

        const subtotal = product.unitPrice * quantity;
        resolvedItems.push({
          productId,
          farmerId: product.farmerId,
          productName: product.productName,
          quantity,
          unitPrice: product.unitPrice,
          subtotal
        });
      }

      // Group resolved items by farmerId (string key — ObjectId equality by
      // reference doesn't work as a Map/object key).
      const groupsByFarmer = new Map();
      for (const item of resolvedItems) {
        const key = String(item.farmerId);
        if (!groupsByFarmer.has(key)) groupsByFarmer.set(key, []);
        groupsByFarmer.get(key).push(item);
      }

      const checkoutGroupId = new mongoose.Types.ObjectId();

      for (const [farmerId, farmerItems] of groupsByFarmer) {
        const totalAmount = farmerItems.reduce((sum, i) => sum + i.subtotal, 0);

        const created = await Order.create([{
          customerId: customer._id,
          farmerId,
          checkoutGroupId,
          totalAmount,
          deliveryAddress,
          paymentMethod: paymentMethod || 'COD',
          notes
        }], { session });
        const order = created[0];

        await OrderItem.insertMany(
          farmerItems.map((i) => ({ ...i, orderId: order._id })),
          { session }
        );

        createdOrders.push({ ...order.toObject(), items: farmerItems });
      }
    });

    // Phase 1 / Step 7 (Notifications): fired outside the transaction, on a
    // best-effort basis — a notification failing to write should never roll
    // back an order that already succeeded. One notification per split
    // order, since each is a distinct fulfillment the customer will track
    // separately.
    // after — same fire-and-forget error handling (a notification failure still
    // can't fail the order), just awaited so the writes finish before
    // placeOrder hands control back to the caller
    await Promise.all(createdOrders.map((order) =>
      notificationService.createNotification(userId, {
        type: 'order',
        title: 'Order Placed',
        message: `Your order for LKR ${order.totalAmount.toFixed(2)} has been placed.`,
        relatedOrderId: order._id
      }).catch((err) => console.error('Failed to create order-placed notification:', err.message))
    ));

    await Promise.all(createdOrders.map(async (order) => {
      const farmer = await Farmer.findById(order.farmerId).catch(() => null);
      if (!farmer) return;
      return notificationService.createNotification(farmer.userId, {
        type: 'order',
        title: 'New Order Received',
        message: `You have a new order for LKR ${order.totalAmount.toFixed(2)}.`,
        relatedOrderId: order._id
      }).catch((err) => console.error('Failed to create new-order notification for farmer:', err.message));
    }));

    return createdOrders;
  } finally {
    session.endSession();
  }
};

exports.getMyOrders = async (userId) => {
  const customer = await getCustomerOrThrow(userId);
  const orders = await Order.find({ customerId: customer._id }).sort({ createdAt: -1 });
  const orderIds = orders.map((o) => o._id);
  const items = await OrderItem.find({ orderId: { $in: orderIds } });

  return orders.map((order) => ({
    ...order.toObject(),
    items: items.filter((i) => String(i.orderId) === String(order._id))
  }));
};

exports.getOrderById = async (userId, orderId) => {
  const customer = await getCustomerOrThrow(userId);

  const order = await Order.findOne({ _id: orderId, customerId: customer._id });
  if (!order) throw notFound('Order not found');

  const items = await OrderItem.find({ orderId: order._id });

  // Phase 2 / Step 2.1: let the frontend show "this checkout also created
  // N other order(s)" without a second round trip.
  const siblingOrderIds = (
    await Order.find(
      { checkoutGroupId: order.checkoutGroupId, _id: { $ne: order._id } },
      '_id'
    )
  ).map((o) => o._id);

  return { ...order.toObject(), items, siblingOrderIds };
};

// Phase 1 / Step 2 (Cancel Order).
// Scoped to { _id: orderId, customerId: customer._id } — same BOLA-safe
// pattern as getOrderById, so a customer can never cancel someone else's
// order by guessing an id. Operates on ONE split order at a time — cancels
// only that farmer's portion of a multi-farmer checkout, not its siblings;
// that's intentional (a customer may want tomatoes from Farm A but no
// longer want rice from Farm B).
//
// BUG FIX: same reasoning as placeOrder above — the restock-then-save
// sequence is one transaction instead of a manual rollback loop, so a
// mid-way failure can't leave stock incremented without the order actually
// being marked Cancelled (or vice versa).
exports.cancelOrder = async (userId, orderId, reason) => {
  const customer = await getCustomerOrThrow(userId);

  const session = await mongoose.startSession();
  try {
    let result;

    await session.withTransaction(async () => {
      const order = await Order.findOne({ _id: orderId, customerId: customer._id }).session(session);
      if (!order) throw notFound('Order not found');

      if (!CANCELLABLE_STATUSES.includes(order.orderStatus)) {
        throw badRequest('Order can no longer be cancelled — it is already being prepared');
      }

      const items = await restockOrderItems(order._id, session);

      order.orderStatus = 'Cancelled';
      order.cancelReason = reason;
      order.cancelledAt = new Date();
      await order.save({ session });

      result = { ...order.toObject(), items };
    });

    // Phase 1 / Step 7 (Notifications): same best-effort, outside-the-
    // transaction reasoning as placeOrder above.
    notificationService.createNotification(userId, {
      type: 'order',
      title: 'Order Cancelled',
      message: 'Your order has been cancelled and the items have been restocked.',
      relatedOrderId: result._id
    }).catch((err) => console.error('Failed to create order-cancelled notification:', err.message));

    return result;
  } finally {
    session.endSession();
  }
};

// ---------------------------------------------------------------------------
// Batch 2 — Farmer-facing order lifecycle
// ---------------------------------------------------------------------------

// @route GET /api/farmers/orders
exports.getFarmerOrders = async (userId) => {
  const farmer = await getFarmerOrThrow(userId);

  const orders = await Order.find({ farmerId: farmer._id }).sort({ createdAt: -1 });
  const orderIds = orders.map((o) => o._id);
  const items = await OrderItem.find({ orderId: { $in: orderIds } });

  return orders.map((order) => ({
    ...order.toObject(),
    items: items.filter((i) => String(i.orderId) === String(order._id))
  }));
};

// @route GET /api/farmers/orders/:id
// Scoped to { _id: orderId, farmerId: farmer._id } — BOLA-safe, same
// pattern as every other "touch one of mine" endpoint in this codebase.
exports.getFarmerOrderById = async (userId, orderId) => {
  const farmer = await getFarmerOrThrow(userId);

  const order = await Order.findOne({ _id: orderId, farmerId: farmer._id });
  if (!order) throw notFound('Order not found');

  const items = await OrderItem.find({ orderId: order._id });
  return { ...order.toObject(), items };
};

// @route PATCH /api/farmers/orders/:id/confirm — Placed -> Confirmed
exports.confirmOrder = async (userId, orderId) => {
  const farmer = await getFarmerOrThrow(userId);

  const order = await Order.findOne({ _id: orderId, farmerId: farmer._id });
  if (!order) throw notFound('Order not found');

  assertValidTransition(order.orderStatus, 'Confirmed');
  order.orderStatus = 'Confirmed';
  await order.save();

  await notifyCustomer(
    order,
    'Order Confirmed',
    'Your order has been confirmed by the farmer and will be prepared soon.'
  );

  return order;
};

// @route PATCH /api/farmers/orders/:id/reject — Placed/Confirmed -> Cancelled
// Reuses the same transaction+restock logic as the customer's cancelOrder
// (via the shared restockOrderItems helper), just entered from the
// farmer's side and scoped to farmerId instead of customerId.
exports.rejectOrder = async (userId, orderId, reason) => {
  const farmer = await getFarmerOrThrow(userId);

  const session = await mongoose.startSession();
  try {
    let result;

    await session.withTransaction(async () => {
      const order = await Order.findOne({ _id: orderId, farmerId: farmer._id }).session(session);
      if (!order) throw notFound('Order not found');

      assertValidTransition(order.orderStatus, 'Cancelled');

      const items = await restockOrderItems(order._id, session);

      order.orderStatus = 'Cancelled';
      order.cancelReason = reason;
      order.cancelledAt = new Date();
      await order.save({ session });

      result = { ...order.toObject(), items };
    });

    await notifyCustomer(
      result,
      'Order Rejected',
      reason
        ? `Your order was rejected by the farmer: ${reason}`
        : 'Your order was rejected by the farmer and the items have been restocked.'
    );

    return result;
  } finally {
    session.endSession();
  }
};

// @route PATCH /api/farmers/orders/:id/prepare — Confirmed -> Preparing
exports.prepareOrder = async (userId, orderId) => {
  const farmer = await getFarmerOrThrow(userId);

  const order = await Order.findOne({ _id: orderId, farmerId: farmer._id });
  if (!order) throw notFound('Order not found');

  assertValidTransition(order.orderStatus, 'Preparing');
  order.orderStatus = 'Preparing';
  await order.save();

  await notifyCustomer(
    order,
    'Order Being Prepared',
    'Your order is now being prepared by the farmer.'
  );

  return order;
};

// @route PATCH /api/farmers/orders/:id/dispatch — Preparing -> OutForDelivery
//
// Delivery Portal Batch 1 (retrofit): entering 'OutForDelivery' is also what
// makes a PolaLogistics order visible in the delivery partner pool — see the
// deliveryMethod/deliveryPartnerId/deliveryStatus ADR in models/Order.js.
// SelfPickup orders skip this entirely and stay 'NotApplicable' for their
// whole lifecycle, since no delivery partner is ever involved for those.
exports.dispatchOrder = async (userId, orderId) => {
  const farmer = await getFarmerOrThrow(userId);

  const order = await Order.findOne({ _id: orderId, farmerId: farmer._id });
  if (!order) throw notFound('Order not found');

  assertValidTransition(order.orderStatus, 'OutForDelivery');
  order.orderStatus = 'OutForDelivery';
  if (order.deliveryMethod === 'PolaLogistics') {
    order.deliveryStatus = 'Unassigned';
  }
  await order.save();

  await notifyCustomer(
    order,
    'Order Out for Delivery',
    'Your order is out for delivery.'
  );

  return order;
};

// ---------------------------------------------------------------------------
// Delivery Portal Batch 3 — Customer-submitted delivery rating
// ---------------------------------------------------------------------------
//
// This lives here, not in deliveryService.js, because it's a Customer-owned
// action on their own Order (same ownership shape as cancelOrder/getOrderById
// right above) — deliveryService.js's own functions are all scoped to
// { deliveryPartnerId } for the partner's side of an assignment, and this
// isn't that. The one piece that DOES belong to deliveryService.js (updating
// DeliveryPartner.averageRating) is delegated to it via recordRating(),
// keeping this function from needing to know that model's internals.
const deliveryService = require('./deliveryService');

// @route POST /api/orders/:id/delivery-rating (Customer, owner only)
// Requires orderStatus === 'Delivered' — rating something still in transit,
// or an order that used SelfPickup / was Cancelled, doesn't make sense (no
// delivery partner was ever meaningfully involved). One rating per order:
// deliveryRating starts null and this only ever fires once per order from
// the frontend, but the check below also guards the API itself against a
// second submission silently overwriting the first.
exports.submitDeliveryRating = async (userId, orderId, { rating, comment }) => {
  const customer = await getCustomerOrThrow(userId);

  const order = await Order.findOne({ _id: orderId, customerId: customer._id });
  if (!order) throw notFound('Order not found');

  if (order.orderStatus !== 'Delivered') {
    throw badRequest('You can only rate a delivery once the order has been delivered');
  }
  if (order.deliveryRating !== null) {
    throw badRequest('This delivery has already been rated');
  }
  if (!order.deliveryPartnerId) {
    throw badRequest('This order has no delivery partner to rate');
  }

  order.deliveryRating = rating;
  order.deliveryRatingComment = comment || null;
  await order.save();

  await deliveryService.recordRating(order.deliveryPartnerId, rating);

  return order;
};