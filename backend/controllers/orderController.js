const orderService = require('../services/orderService');
const handleError = require('../utils/handleError');

// @route POST /api/orders (Customer)
// Phase 2 / Step 2.1: a cart spanning multiple farmers is split into one
// Order per farmer (see models/Order.js ADR) — response is always plural
// `orders` (an array), even when the cart only produced one. Frontend
// callers must not assume a single `order` key any more.
exports.placeOrder = async (req, res) => {
  try {
    const orders = await orderService.placeOrder(req.user._id, req.body);
    res.status(201).json({ message: 'Order placed successfully', orders });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/orders/mine (Customer)
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await orderService.getMyOrders(req.user._id);
    res.json(orders);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/orders/:id (Customer, owner only)
exports.getOrderById = async (req, res) => {
  try {
    const order = await orderService.getOrderById(req.user._id, req.params.id);
    res.json(order);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/orders/:id/cancel (Customer, owner only)
exports.cancelOrder = async (req, res) => {
  try {
    const order = await orderService.cancelOrder(req.user._id, req.params.id, req.body.reason);
    res.json({ message: 'Order cancelled', order });
  } catch (error) { handleError(res, error); }
};

// @route POST /api/orders/:id/delivery-rating (Customer, owner only)
exports.submitDeliveryRating = async (req, res) => {
  try {
    const order = await orderService.submitDeliveryRating(req.user._id, req.params.id, req.body);
    res.status(201).json({ message: 'Delivery rated', order });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Batch 2 — Farmer-facing order lifecycle
// ---------------------------------------------------------------------------

// @route GET /api/farmers/orders (Farmer)
exports.getFarmerOrders = async (req, res) => {
  try {
    const orders = await orderService.getFarmerOrders(req.user._id);
    res.json(orders);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/farmers/orders/:id (Farmer, owner only)
exports.getFarmerOrderById = async (req, res) => {
  try {
    const order = await orderService.getFarmerOrderById(req.user._id, req.params.id);
    res.json(order);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/farmers/orders/:id/confirm (Farmer, owner only)
exports.confirmOrder = async (req, res) => {
  try {
    const order = await orderService.confirmOrder(req.user._id, req.params.id);
    res.json({ message: 'Order confirmed', order });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/farmers/orders/:id/reject (Farmer, owner only)
exports.rejectOrder = async (req, res) => {
  try {
    const order = await orderService.rejectOrder(req.user._id, req.params.id, req.body.reason);
    res.json({ message: 'Order rejected', order });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/farmers/orders/:id/prepare (Farmer, owner only)
exports.prepareOrder = async (req, res) => {
  try {
    const order = await orderService.prepareOrder(req.user._id, req.params.id);
    res.json({ message: 'Order marked as preparing', order });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/farmers/orders/:id/dispatch (Farmer, owner only)
exports.dispatchOrder = async (req, res) => {
  try {
    const order = await orderService.dispatchOrder(req.user._id, req.params.id);
    res.json({ message: 'Order dispatched', order });
  } catch (error) { handleError(res, error); }
};