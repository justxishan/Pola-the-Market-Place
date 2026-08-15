const Farmer = require('../models/Farmer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Customer = require('../models/Customer');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

const getFarmerOrThrow = async (userId) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');
  return farmer;
};

// Shared date-range query-param handling (?from=&to=), same optional
// $gte/$lte pattern as productService.getInventoryLogs.
const buildDateRangeFilter = ({ from, to } = {}) => {
  if (!from && !to) return null;
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) range.$lte = new Date(to);
  return range;
};

// @route GET /api/farmers/analytics/sales (Farmer)
// Revenue trend over Delivered orders only — a Placed/Cancelled order was
// never actually fulfilled, so it shouldn't count as "sales". Buckets by
// calendar day; totals are summed from the same bucketed rows rather than
// a second query, so the daily breakdown and the headline totals can never
// drift apart.
exports.getSalesAnalytics = async (userId, { from, to } = {}) => {
  const farmer = await getFarmerOrThrow(userId);

  const match = { farmerId: farmer._id, orderStatus: 'Delivered' };
  const dateRange = buildDateRangeFilter({ from, to });
  if (dateRange) match.createdAt = dateRange;

  const daily = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        orderCount: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const totals = daily.reduce(
    (acc, d) => ({ revenue: acc.revenue + d.revenue, orderCount: acc.orderCount + d.orderCount }),
    { revenue: 0, orderCount: 0 }
  );

  return {
    daily: daily.map((d) => ({ date: d._id, revenue: d.revenue, orderCount: d.orderCount })),
    totalRevenue: totals.revenue,
    totalOrders: totals.orderCount
  };
};

// @route GET /api/farmers/analytics/products (Farmer)
// Top/bottom performers by revenue and units sold, over Delivered orders
// in the given date range. productName is read off OrderItem's own
// snapshot (not re-joined to Product) — same reasoning as everywhere else
// in this codebase that reads OrderItem: it's what the customer actually
// saw and paid for at the time, even if the listing has since changed.
exports.getProductAnalytics = async (userId, { from, to, limit = 5 } = {}) => {
  const farmer = await getFarmerOrThrow(userId);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 5));

  const orderMatch = { farmerId: farmer._id, orderStatus: 'Delivered' };
  const dateRange = buildDateRangeFilter({ from, to });
  if (dateRange) orderMatch.createdAt = dateRange;

  const deliveredOrderIds = (await Order.find(orderMatch, '_id')).map((o) => o._id);

  const performance = await OrderItem.aggregate([
    { $match: { orderId: { $in: deliveredOrderIds } } },
    {
      $group: {
        _id: '$productId',
        productName: { $first: '$productName' },
        unitsSold: { $sum: '$quantity' },
        revenue: { $sum: '$subtotal' }
      }
    }
  ]);

  const items = performance.map((p) => ({
    productId: p._id,
    productName: p.productName,
    unitsSold: p.unitsSold,
    revenue: p.revenue
  }));

  const byRevenueDesc = [...items].sort((a, b) => b.revenue - a.revenue);
  const byUnitsDesc = [...items].sort((a, b) => b.unitsSold - a.unitsSold);

  return {
    topByRevenue: byRevenueDesc.slice(0, limitNum),
    bottomByRevenue: [...byRevenueDesc].reverse().slice(0, limitNum),
    topByUnitsSold: byUnitsDesc.slice(0, limitNum)
  };
};

// @route GET /api/farmers/analytics/customers (Farmer)
// Repeat-buyer counts and order volume by buyer. Counts every non-
// cancelled order (not just Delivered) — "has this person ordered from me
// more than once" is about buying intent, not fulfillment outcome, so a
// still-in-progress order should still count toward their order history.
exports.getCustomerAnalytics = async (userId, { from, to } = {}) => {
  const farmer = await getFarmerOrThrow(userId);

  const match = { farmerId: farmer._id, orderStatus: { $ne: 'Cancelled' } };
  const dateRange = buildDateRangeFilter({ from, to });
  if (dateRange) match.createdAt = dateRange;

  const perCustomer = await Order.aggregate([
    { $match: match },
    { $group: { _id: '$customerId', orderCount: { $sum: 1 }, totalSpent: { $sum: '$totalAmount' } } },
    { $sort: { orderCount: -1 } }
  ]);

  const customerDocs = await Customer.find(
    { _id: { $in: perCustomer.map((c) => c._id) } }
  ).populate('userId', 'firstName lastName');
  const nameById = new Map(
    customerDocs.map((c) => [
      String(c._id),
      [c.userId?.firstName, c.userId?.lastName].filter(Boolean).join(' ') || 'Pola Customer'
    ])
  );

  const customers = perCustomer.map((c) => ({
    customerId: c._id,
    customerName: nameById.get(String(c._id)) || 'Pola Customer',
    orderCount: c.orderCount,
    totalSpent: c.totalSpent
  }));

  return {
    customers,
    totalCustomers: customers.length,
    repeatBuyerCount: customers.filter((c) => c.orderCount > 1).length
  };
};

// @route GET /api/farmers/analytics/overview (Farmer)
// Combined summary for the dashboard KPI strip (batch plan item 4).
//
// Batch 7 / item 5 — Farmer.totalSales/averageRating sync. Decision:
// recompute lazily on read rather than update incrementally on every
// order/review event. An incremental hook would need to fire the moment
// an order reaches 'Delivered' — but nothing in this codebase transitions
// an order to Delivered yet (that's Phase 3's delivery-tracking flow,
// not built here), so there's no event to hook into today. Recomputing
// here keeps both fields correct whenever the dashboard is actually
// loaded, with no dependency on a not-yet-existing hook elsewhere.
// averageRating is a review-count-weighted average of each product's own
// averageRating/reviewCount (already kept in sync per-product by
// models/Review.js's post-save hook), not a fresh Review aggregation —
// cheaper, and it's the same number either way.
exports.getOverview = async (userId) => {
  const farmer = await getFarmerOrThrow(userId);

  const [deliveredAgg, products, pendingOrdersCount] = await Promise.all([
    Order.aggregate([
      { $match: { farmerId: farmer._id, orderStatus: 'Delivered' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, totalOrders: { $sum: 1 } } }
    ]),
    Product.find({ farmerId: farmer._id }, 'averageRating reviewCount lowStockThreshold quantityAvailable status'),
    Order.countDocuments({
      farmerId: farmer._id,
      orderStatus: { $in: ['Placed', 'Confirmed', 'Preparing', 'OutForDelivery'] }
    })
  ]);

  const totalRevenue = deliveredAgg[0]?.totalRevenue || 0;
  const totalOrders = deliveredAgg[0]?.totalOrders || 0;

  const totalReviewCount = products.reduce((sum, p) => sum + p.reviewCount, 0);
  const averageRating = totalReviewCount > 0
    ? products.reduce((sum, p) => sum + p.averageRating * p.reviewCount, 0) / totalReviewCount
    : 0;

  const lowStockCount = products.filter((p) => p.quantityAvailable <= p.lowStockThreshold).length;
  const activeProductCount = products.filter((p) => p.status === 'Active').length;

  if (farmer.totalSales !== totalRevenue || farmer.averageRating !== averageRating) {
    farmer.totalSales = totalRevenue;
    farmer.averageRating = averageRating;
    await farmer.save();
  }

  return {
    totalRevenue,
    totalOrders,
    averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    averageRating,
    activeProductCount,
    totalProductCount: products.length,
    lowStockCount,
    pendingOrdersCount
  };
};
