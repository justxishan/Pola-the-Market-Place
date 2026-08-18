const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Farmer = require('../models/Farmer');
const Customer = require('../models/Customer');
const User = require('../models/User');
const Role = require('../models/Role');

// ---------------------------------------------------------------------------
// Admin Portal Batch 9 (Part 1) — Platform Analytics
//
// Separate file from adminService.js — this one's purely aggregation,
// mirrors the shape of Farmer's analyticsService.js but platform-wide
// instead of per-farmer. Every function here is deliberately unscoped (no
// userId/getAdminOrThrow argument) since none of this is "touch one of
// mine" data — every admin sees the same platform-wide numbers, unlike
// every other service in this codebase.
//
// Reuses the same `from`/`to` date-range filter pattern Farmer Batch 7
// used, verbatim.
// ---------------------------------------------------------------------------

const buildDateRangeFilter = ({ from, to } = {}) => {
  if (!from && !to) return null;
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) range.$lte = new Date(to);
  return range;
};

// @route GET /api/admin/analytics/sales (Admin)
// Platform-wide revenue trend, bucketed by calendar MONTH (not day — unlike
// Farmer's per-farmer daily breakdown, this view is meant to span a long
// history at a glance, matching AnalyticsHub's "Revenue Trend" chart).
// Delivered orders only, same "only count what was actually fulfilled"
// reasoning as Farmer Batch 7's getSalesAnalytics.
exports.getRevenueTrend = async ({ from, to } = {}) => {
  const match = { orderStatus: 'Delivered' };
  const dateRange = buildDateRangeFilter({ from, to });
  if (dateRange) match.createdAt = dateRange;

  const monthly = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        orderCount: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  return monthly.map((m) => ({ month: m._id, revenue: m.revenue, orderCount: m.orderCount }));
};

// @route GET /api/admin/analytics/users (Admin)
// Cumulative customer/farmer counts by month, matching UserGrowthChart's
// "growing over time" line chart. Computed as: bucket every User of each
// role by their signup month, then cumulative-sum across ALL months first
// (so the running total is always correct), and only apply from/to as a
// display-window slice on the already-cumulative rows afterward — filtering
// the underlying User query by from/to instead would undercount every
// month's total by excluding everyone who signed up earlier.
exports.getUserGrowthTrend = async ({ from, to } = {}) => {
  const [customerRole, farmerRole] = await Promise.all([
    Role.findOne({ roleName: 'Customer' }),
    Role.findOne({ roleName: 'Farmer' })
  ]);

  const bucketByMonth = async (roleId) => {
    if (!roleId) return [];
    return User.aggregate([
      { $match: { roleId } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  };

  const [customerMonthly, farmerMonthly] = await Promise.all([
    bucketByMonth(customerRole?._id),
    bucketByMonth(farmerRole?._id)
  ]);

  const customerByMonth = Object.fromEntries(customerMonthly.map((m) => [m._id, m.count]));
  const farmerByMonth = Object.fromEntries(farmerMonthly.map((m) => [m._id, m.count]));
  const months = [...new Set([...Object.keys(customerByMonth), ...Object.keys(farmerByMonth)])].sort();

  let cumCustomers = 0;
  let cumFarmers = 0;
  const cumulative = months.map((month) => {
    cumCustomers += customerByMonth[month] || 0;
    cumFarmers += farmerByMonth[month] || 0;
    return { month, customers: cumCustomers, farmers: cumFarmers };
  });

  return cumulative.filter((row) => (!from || row.month >= from.slice(0, 7)) && (!to || row.month <= to.slice(0, 7)));
};

// @route GET /api/admin/analytics/categories (Admin)
// Revenue by product category, over Delivered orders — the "Where GMV is
// coming from" breakdown. OrderItem doesn't carry categoryId directly, so
// this joins through Product.categoryId (product identity can drift after
// the order, but its current category is what CategoryBreakdownChart wants
// to slice by, same reasoning as adminService.listAllProducts joining live
// Product/Category docs rather than reading a snapshot).
exports.getCategoryBreakdown = async ({ from, to } = {}) => {
  const orderMatch = { orderStatus: 'Delivered' };
  const dateRange = buildDateRangeFilter({ from, to });
  if (dateRange) orderMatch.createdAt = dateRange;

  const deliveredOrderIds = (await Order.find(orderMatch, '_id')).map((o) => o._id);
  if (deliveredOrderIds.length === 0) return [];

  const breakdown = await OrderItem.aggregate([
    { $match: { orderId: { $in: deliveredOrderIds } } },
    { $lookup: { from: 'products', localField: 'productId', foreignField: '_id', as: 'product' } },
    { $unwind: '$product' },
    { $group: { _id: '$product.categoryId', revenue: { $sum: '$subtotal' } } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
    { $unwind: '$category' },
    { $project: { _id: 0, category: '$category.categoryName', revenue: 1 } },
    { $sort: { revenue: -1 } }
  ]);

  return breakdown;
};

// @route GET /api/admin/analytics/regions (Admin)
// Order count by delivery province — "Where demand is concentrated".
// deliveryAddress is set on every Order regardless of deliveryMethod
// (SelfPickup vs PolaLogistics), so this is unfiltered by deliveryMethod —
// it's a demand-geography view, not a fulfillment one.
exports.getRegionBreakdown = async ({ from, to } = {}) => {
  const match = {};
  const dateRange = buildDateRangeFilter({ from, to });
  if (dateRange) match.createdAt = dateRange;

  const regions = await Order.aggregate([
    { $match: match },
    { $group: { _id: '$deliveryAddress.province', orders: { $sum: 1 } } },
    { $sort: { orders: -1 } },
    { $project: { _id: 0, region: '$_id', orders: 1 } }
  ]);

  return regions;
};

// @route GET /api/admin/analytics/top-farmers (Admin)
// Ranked by total sales over Delivered orders in range. rating is read off
// Farmer.averageRating (already kept correct per-farmer by Farmer Batch 7's
// getOverview lazy-recompute) rather than re-aggregated here.
exports.getTopFarmers = async ({ from, to, limit = 10 } = {}) => {
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const match = { orderStatus: 'Delivered' };
  const dateRange = buildDateRangeFilter({ from, to });
  if (dateRange) match.createdAt = dateRange;

  const perFarmer = await Order.aggregate([
    { $match: match },
    { $group: { _id: '$farmerId', sales: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
    { $sort: { sales: -1 } },
    { $limit: limitNum }
  ]);
  if (perFarmer.length === 0) return [];

  const farmerDocs = await Farmer.find({ _id: { $in: perFarmer.map((f) => f._id) } })
    .populate('userId', 'firstName lastName');
  const farmerById = new Map(farmerDocs.map((f) => [String(f._id), f]));

  return perFarmer.map((f) => {
    const farmer = farmerById.get(String(f._id));
    const fullName = farmer ? [farmer.userId?.firstName, farmer.userId?.lastName].filter(Boolean).join(' ') : null;
    return {
      farmerId: f._id,
      name: fullName || 'Unknown Farmer',
      farm: farmer?.farmName || 'Unknown Farm',
      sales: f.sales,
      orders: f.orders,
      rating: farmer?.averageRating || 0
    };
  });
};

// @route GET /api/admin/analytics/top-products (Admin)
// Platform-wide equivalent of Farmer Batch 7's getProductAnalytics
// topByRevenue, just not scoped to one farmer.
exports.getTopProducts = async ({ from, to, limit = 10 } = {}) => {
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const orderMatch = { orderStatus: 'Delivered' };
  const dateRange = buildDateRangeFilter({ from, to });
  if (dateRange) orderMatch.createdAt = dateRange;

  const deliveredOrderIds = (await Order.find(orderMatch, '_id')).map((o) => o._id);
  if (deliveredOrderIds.length === 0) return [];

  const performance = await OrderItem.aggregate([
    { $match: { orderId: { $in: deliveredOrderIds } } },
    {
      $group: {
        _id: '$productId',
        productName: { $first: '$productName' },
        unitsSold: { $sum: '$quantity' },
        revenue: { $sum: '$subtotal' }
      }
    },
    { $sort: { revenue: -1 } },
    { $limit: limitNum }
  ]);

  return performance.map((p) => ({
    productId: p._id,
    name: p.productName,
    unitsSold: p.unitsSold,
    revenue: p.revenue
  }));
};

// @route GET /api/admin/analytics/retention (Admin)
// Customer retention cohort table — % of each signup-month cohort that
// placed at least one order in that same calendar month (month1), the
// next month (month2), and the month after that (month3). Real
// computation, not a fabricated 100/X/Y like the mock data: month1 isn't
// hardcoded to 100, it's however many of that cohort actually ordered
// during their signup month.
//
// Runs one Order.distinct query per cohort/month-offset — fine at admin-
// analytics scale (a handful of monthly cohorts), not meant to scale to
// per-day cohorts or millions of customers.
exports.getRetentionCohorts = async () => {
  const customers = await Customer.find({}, '_id createdAt');
  if (customers.length === 0) return [];

  const cohortMap = new Map(); // 'YYYY-MM' -> [customerId, ...]
  customers.forEach((c) => {
    const key = c.createdAt.toISOString().slice(0, 7);
    if (!cohortMap.has(key)) cohortMap.set(key, []);
    cohortMap.get(key).push(c._id);
  });

  const sortedCohortKeys = [...cohortMap.keys()].sort();

  return Promise.all(sortedCohortKeys.map(async (cohortKey) => {
    const customerIds = cohortMap.get(cohortKey);
    const cohortStart = new Date(`${cohortKey}-01T00:00:00.000Z`);

    const activePctForOffset = async (offset) => {
      const rangeStart = new Date(cohortStart);
      rangeStart.setUTCMonth(rangeStart.getUTCMonth() + offset);
      const rangeEnd = new Date(rangeStart);
      rangeEnd.setUTCMonth(rangeEnd.getUTCMonth() + 1);

      const activeIds = await Order.distinct('customerId', {
        customerId: { $in: customerIds },
        createdAt: { $gte: rangeStart, $lt: rangeEnd }
      });
      return Math.round((activeIds.length / customerIds.length) * 100);
    };

    const [month1, month2, month3] = await Promise.all([
      activePctForOffset(0), activePctForOffset(1), activePctForOffset(2)
    ]);

    return {
      cohort: cohortStart.toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
      cohortSize: customerIds.length,
      month1, month2, month3
    };
  }));
};

// @route GET /api/admin/analytics/overview (Admin)
// Combined summary for AnalyticsKpiOverview's KPI strip — this month's
// revenue, month-over-month growth %, and running customer/farmer totals.
// Derived from getRevenueTrend/getUserGrowthTrend's own output (never a
// second independent computation) so the KPI strip can never drift from
// the detailed charts underneath it.
exports.getOverview = async () => {
  const [revenueTrend, userGrowthTrend] = await Promise.all([
    exports.getRevenueTrend({}),
    exports.getUserGrowthTrend({})
  ]);

  const last = revenueTrend[revenueTrend.length - 1];
  const prev = revenueTrend[revenueTrend.length - 2];
  const revenueThisMonth = last?.revenue || 0;
  const momGrowthPct = prev && prev.revenue > 0
    ? ((revenueThisMonth - prev.revenue) / prev.revenue) * 100
    : null;

  const lastGrowth = userGrowthTrend[userGrowthTrend.length - 1] || { customers: 0, farmers: 0 };

  return {
    revenueThisMonth,
    momGrowthPct,
    totalCustomers: lastGrowth.customers,
    totalFarmers: lastGrowth.farmers
  };
};
