const Customer = require('../models/Customer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');

const badRequest = (msg) => { const e = new Error(msg); e.statusCode = 400; return e; };
const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

exports.placeOrder = async (userId, { items, deliveryAddress, paymentMethod, notes }) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');

  let totalAmount = 0;
  const resolvedItems = [];
  const decremented = []; // track for rollback if something fails midway

  try {
    for (const { productId, quantity } of items) {
      const product = await Product.findById(productId);
      if (!product) throw badRequest(`Product ${productId} not found`);
      if (product.status !== 'Active') throw badRequest(`${product.productName} is not available`);

      // Atomic stock check-and-decrement: only succeeds if enough stock exists,
      // preventing overselling under concurrent orders.
      const updated = await Product.findOneAndUpdate(
        { _id: productId, quantityAvailable: { $gte: quantity } },
        { $inc: { quantityAvailable: -quantity } },
        { new: true }
      );
      if (!updated) throw badRequest(`Not enough stock for ${product.productName}`);
      decremented.push({ productId, quantity });

      const subtotal = product.unitPrice * quantity;
      totalAmount += subtotal;
      resolvedItems.push({
        productId,
        farmerId: product.farmerId,
        productName: product.productName,
        quantity,
        unitPrice: product.unitPrice,
        subtotal
      });
    }

    const order = await Order.create({
      customerId: customer._id,
      totalAmount,
      deliveryAddress,
      paymentMethod: paymentMethod || 'COD',
      notes
    });

    await OrderItem.insertMany(resolvedItems.map((i) => ({ ...i, orderId: order._id })));

    return order;
  } catch (error) {
    // Roll back any stock already decremented before the failure
    for (const { productId, quantity } of decremented) {
      await Product.updateOne({ _id: productId }, { $inc: { quantityAvailable: quantity } });
    }
    throw error;
  }
};

exports.getMyOrders = async (userId) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');
  const orders = await Order.find({ customerId: customer._id }).sort({ createdAt: -1 });
  const orderIds = orders.map((o) => o._id);
  const items = await OrderItem.find({ orderId: { $in: orderIds } });

  return orders.map((order) => ({
    ...order.toObject(),
    items: items.filter((i) => String(i.orderId) === String(order._id))
  }));
};

exports.getOrderById = async (userId, orderId) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');

  const order = await Order.findOne({ _id: orderId, customerId: customer._id });
  if (!order) throw notFound('Order not found');

  const items = await OrderItem.find({ orderId: order._id });
  return { ...order.toObject(), items };
};
