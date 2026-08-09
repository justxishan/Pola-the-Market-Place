const orderService = require('../services/orderService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route POST /api/orders (Customer)
exports.placeOrder = async (req, res) => {
  try {
    const order = await orderService.placeOrder(req.user._id, req.body);
    res.status(201).json({ message: 'Order placed successfully', order });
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
