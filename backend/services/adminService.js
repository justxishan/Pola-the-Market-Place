const Farmer = require('../models/Farmer');
const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const DeliveryPartner = require('../models/DeliveryPartner');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Dispute = require('../models/Dispute');
const SystemSetting = require('../models/SystemSetting');
const AuditLog = require('../models/AuditLog');
const { notFound, conflict, badRequest } = require('../utils/httpErrors');
const notificationService = require('./notificationService');
const authService = require('./authService');

// Same reasoning as productService.js's escapeRegex — a client-supplied
// search string must never be interpreted as regex syntax (ReDoS /
// unexpected-match risk). Not shared cross-file yet; same one-liner.
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Batch 6 — User Management. Maps a Role.roleName to the sub-profile model
// that holds that role's extra fields, so listUsers/getUserDetail can
// attach a `roleData` object shaped the way UserTableView/UserProfileDrawer
// already expect (mirrors frontend/src/data/adminUserMockData.js's shape).
const roleModelMap = { Customer, Farmer, DeliveryPartner, Admin };

// Batch-fetches each role's sub-profile in one query per role present in
// the page (never one query per user), then stitches roleData onto each
// User doc. Also flattens roleId -> role (the populated roleName string),
// since the frontend never needs the raw Role document.
async function attachRoleData(users) {
  const idsByRole = {};
  users.forEach((u) => {
    const roleName = u.roleId && u.roleId.roleName;
    if (!roleName) return;
    (idsByRole[roleName] = idsByRole[roleName] || []).push(u._id);
  });

  const roleDataByUserId = {};
  await Promise.all(Object.entries(idsByRole).map(async ([roleName, userIds]) => {
    const Model = roleModelMap[roleName];
    if (!Model) return;
    const docs = await Model.find({ userId: { $in: userIds } });
    docs.forEach((d) => { roleDataByUserId[String(d.userId)] = d; });
  }));

  return users.map((u) => {
    const obj = u.toObject();
    const roleName = u.roleId && u.roleId.roleName;
    delete obj.roleId;
    delete obj.password;
    return { ...obj, role: roleName, roleData: roleDataByUserId[String(u._id)] || null };
  });
}

// ---------------------------------------------------------------------------
// Admin Portal Batch 5 — Farmer Verification
//
// First Admin service file. Every function here takes the calling admin's
// userId as its first argument, same convention as farmerService/
// deliveryService — even though nothing below actually needs to look the
// admin up (there's no per-admin scoping on any of this, unlike a Farmer/
// DeliveryPartner "touch one of mine" query), keeping the signature
// consistent means adminController's handlers all read the same way as
// every other controller in the codebase, and getAdminOrThrow is ready to
// drop in here the moment a later batch (e.g. audit-log actorUserId) needs it.
// ---------------------------------------------------------------------------

// @route GET /api/admin/farmers/pending (Admin)
// Paginated, same shape as productService.listProducts /
// deliveryService.getDeliveryHistory. Populates the owning User's
// name/email so the queue table doesn't need a second round trip per row.
exports.getPendingFarmers = async (userId, { page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const filter = { verificationStatus: 'Pending' };

  const [items, total] = await Promise.all([
    Farmer.find(filter)
      .populate('userId', 'firstName lastName email mobileNumber')
      .sort({ createdAt: 1 }) // oldest submissions first — first in, first reviewed
      .skip(skip).limit(limitNum),
    Farmer.countDocuments(filter)
  ]);

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// @route GET /api/admin/farmers/:id (Admin)
// Full farmer profile (all fields, unlike getFarmerOrThrow's usual
// projected reads elsewhere in the codebase — an admin reviewing an
// application needs everything: bank details, documents, farm info) plus
// the owning User's identity fields for display.
exports.getFarmerVerificationDetail = async (userId, farmerId) => {
  const farmer = await Farmer.findById(farmerId)
    .populate('userId', 'firstName lastName email mobileNumber');
  if (!farmer) throw notFound('Farmer not found');
  return farmer;
};

// @route PATCH /api/admin/farmers/:id/approve (Admin)
exports.approveFarmer = async (userId, farmerId) => {
  const farmer = await Farmer.findByIdAndUpdate(
    farmerId,
    { verificationStatus: 'Approved', verificationRejectionReason: null },
    { new: true }
  ).populate('userId', 'firstName lastName email');
  if (!farmer) throw notFound('Farmer not found');

  notificationService.createNotification(farmer.userId._id, {
    type: 'system',
    title: 'Verification approved',
    message: 'Your farm registration has been verified. You can now list and sell products on POLA.'
  }).catch((err) => console.error('Failed to send farmer-approval notification:', err));

  // Batch 9 (Part 2) retrofit: same reasoning as InventoryLog's retrofit
  // into orderService (Farmer Batch 3) — write the audit entry inline and
  // awaited, not fire-and-forget, since this is a data-integrity record,
  // not a best-effort notification.
  await AuditLog.create({
    actorUserId: userId,
    action: 'APPROVE_FARMER',
    targetType: 'Farmer',
    targetId: farmer._id,
    details: { farmName: farmer.farmName }
  });

  return farmer;
};

// @route PATCH /api/admin/farmers/:id/reject (Admin)
exports.rejectFarmer = async (userId, farmerId, reason) => {
  const farmer = await Farmer.findByIdAndUpdate(
    farmerId,
    { verificationStatus: 'Rejected', verificationRejectionReason: reason },
    { new: true }
  ).populate('userId', 'firstName lastName email');
  if (!farmer) throw notFound('Farmer not found');

  notificationService.createNotification(farmer.userId._id, {
    type: 'system',
    title: 'Verification rejected',
    message: `Your farm registration was rejected: ${reason}`
  }).catch((err) => console.error('Failed to send farmer-rejection notification:', err));

  await AuditLog.create({
    actorUserId: userId,
    action: 'REJECT_FARMER',
    targetType: 'Farmer',
    targetId: farmer._id,
    details: { farmName: farmer.farmName, reason }
  });

  return farmer;
};

// ---------------------------------------------------------------------------
// Admin Portal Batch 6 — User Management
// ---------------------------------------------------------------------------

// @route GET /api/admin/users (Admin)
// `role` is a Role.roleName ('Customer'/'Farmer'/'DeliveryPartner'/'Admin'),
// matching UserManagementNavTabs' active tab — resolved to a Role._id up
// front so the User query can still use its existing roleId index, rather
// than querying every User and filtering populated roleId in memory.
exports.listUsers = async (userId, { role, status, search, page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const filter = {};
  if (role) {
    const roleDoc = await Role.findOne({ roleName: role });
    // An unrecognized role can't match anything — short-circuit with an
    // empty page instead of silently falling through to "all roles".
    if (!roleDoc) return { items: [], total: 0, page: pageNum, pages: 0 };
    filter.roleId = roleDoc._id;
  }
  if (status) filter.status = status;
  if (search) {
    const re = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ firstName: re }, { lastName: re }, { email: re }, { mobileNumber: re }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).populate('roleId', 'roleName').sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(filter)
  ]);

  const items = await attachRoleData(users);
  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// @route GET /api/admin/users/:id (Admin)
exports.getUserDetail = async (userId, targetUserId) => {
  const user = await User.findById(targetUserId).populate('roleId', 'roleName');
  if (!user) throw notFound('User not found');
  const [detail] = await attachRoleData([user]);
  return detail;
};

// @route PATCH /api/admin/users/:id/status (Admin)
// status is 'Active' or 'Suspended' — the third User.status value ('Pending')
// isn't admin-settable here, it's a signup-flow state. Suspending takes
// effect immediately: authMiddleware.protect already 403s any Suspended
// user's very next request, on every route.
exports.setUserStatus = async (userId, targetUserId, status) => {
  const user = await User.findByIdAndUpdate(
    targetUserId,
    { status },
    { new: true }
  ).populate('roleId', 'roleName');
  if (!user) throw notFound('User not found');

  notificationService.createNotification(user._id, {
    type: 'system',
    title: status === 'Suspended' ? 'Account suspended' : 'Account reactivated',
    message: status === 'Suspended'
      ? 'Your account has been suspended by an administrator. Contact support if you believe this is a mistake.'
      : 'Your account has been reactivated — you can log in as usual.'
  }).catch((err) => console.error('Failed to send account-status notification:', err));

  await AuditLog.create({
    actorUserId: userId,
    action: status === 'Suspended' ? 'SUSPEND_USER' : 'REACTIVATE_USER',
    targetType: 'User',
    targetId: user._id,
    details: { email: user.email, status }
  });

  const [detail] = await attachRoleData([user]);
  return detail;
};

// @route POST /api/admin/users (Admin)
// The "Phase 4 task" seedAdmin.js's own comment flagged: a protected way to
// create additional admins without re-running the CLI script. Reuses
// authService.registerUser's exact mechanics (uniqueness check, username
// generation, password hashing, User + Admin sub-profile creation) instead
// of duplicating them — roleName is hardcoded to 'Admin' here regardless of
// what's passed in, since this whole endpoint only exists to create admins
// and is itself gated behind authorize('Admin') in the route layer.
// Auth Redesign Batch F9 callout: the public POST /api/auth/register route
// (which never allowed 'Admin' as a roleName) was retired entirely in this
// batch — this endpoint now calls authService.registerUser directly as the
// only remaining path into it, admin-gated rather than route-schema-gated.
// registerUser always creates the Admin sub-profile with a fixed
// department/no permissions; patch in whatever this caller actually
// supplied, and stamp createdBy with the calling admin's own userId.
exports.createAdmin = async (userId, { firstName, lastName, email, mobileNumber, password, department, permissions }) => {
  const { user: createdUser } = await authService.registerUser({
    roleName: 'Admin', firstName, lastName, email, mobileNumber, password, termsAccepted: true
  });

  const admin = await Admin.findOneAndUpdate(
    { userId: createdUser.id },
    { department: department || 'General Administration', permissions: permissions || [], createdBy: userId },
    { new: true }
  );

  await AuditLog.create({
    actorUserId: userId,
    action: 'CREATE_ADMIN',
    targetType: 'Admin',
    targetId: admin._id,
    details: { email: createdUser.email, department: admin.department }
  });

  return { user: createdUser, admin };
};

// ---------------------------------------------------------------------------
// Admin Portal Batch 7 — Marketplace Management (Categories + Product Oversight)
// ---------------------------------------------------------------------------

// @route GET /api/admin/categories (Admin)
// Category is otherwise read via the public GET /api/categories
// (categoryController.listCategories), which returns bare Category docs.
// This admin-only view additionally computes each category's live
// productCount via one aggregation (never N+1 per-category counts) —
// CategoryTableView needs it and nothing else does, so it isn't added to
// the public endpoint.
exports.listCategories = async (userId) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ categoryName: 1 }),
    Product.aggregate([{ $group: { _id: '$categoryId', count: { $sum: 1 } } }])
  ]);
  const countByCategoryId = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  return categories.map((c) => ({ ...c.toObject(), productCount: countByCategoryId[String(c._id)] || 0 }));
};

// @route POST /api/admin/categories (Admin)
exports.createCategory = async (userId, { categoryName, description, image }) => {
  const existing = await Category.findOne({ categoryName });
  if (existing) throw conflict('A category with this name already exists');
  return Category.create({ categoryName, description, image });
};

// @route PUT /api/admin/categories/:id (Admin)
exports.updateCategory = async (userId, categoryId, data) => {
  const category = await Category.findByIdAndUpdate(categoryId, data, { new: true, runValidators: true });
  if (!category) throw notFound('Category not found');
  return category;
};

// @route DELETE /api/admin/categories/:id (Admin)
// Decision (batch plan item 1): BLOCK deletion outright if any Product
// still references this category, rather than soft-handling it (e.g.
// reassigning affected products to an "Uncategorized" bucket) —
// Product.categoryId is required, so silently clearing it would leave
// products in a state createProduct/updateProduct could never have
// produced on their own. An admin who genuinely wants to remove a
// populated category has to reassign or remove its products first.
exports.deleteCategory = async (userId, categoryId) => {
  const inUse = await Product.exists({ categoryId });
  if (inUse) throw conflict('Cannot delete a category that still has products assigned to it');

  const category = await Category.findByIdAndDelete(categoryId);
  if (!category) throw notFound('Category not found');
  return category;
};

// @route GET /api/admin/products (Admin)
// Like productService.listProducts but for oversight: not restricted to
// status: 'Active' and not restricted to one farmer.
exports.listAllProducts = async (userId, { farmerId, category, status, search, page = 1, limit = 20 } = {}) => {
  const filter = {};
  if (farmerId) filter.farmerId = farmerId;
  if (category) filter.categoryId = category;
  if (status) filter.status = status;
  if (search) filter.productName = { $regex: escapeRegex(search), $options: 'i' };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(200, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('categoryId', 'categoryName')
      .populate({
        path: 'farmerId',
        select: 'farmName',
        populate: { path: 'userId', select: 'firstName lastName' }
      })
      .sort({ createdAt: -1 })
      .skip(skip).limit(limitNum),
    Product.countDocuments(filter)
  ]);

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// @route PATCH /api/admin/products/:id/remove (Admin)
// Reuses the exact soft-delete mechanic productService.deleteProduct
// already uses when a product has order history (status -> 'Inactive') —
// this is an admin-triggered version of a pattern that already exists,
// not a new one. Unlike productService.deleteProduct there's no
// hard-delete branch here: an admin removing a listing is a moderation
// action, never a cleanup one, so it always leaves the record intact (and
// reversible via restoreProduct below) regardless of order history.
exports.removeProduct = async (userId, productId, reason) => {
  const product = await Product.findByIdAndUpdate(
    productId,
    { status: 'Inactive' },
    { new: true }
  ).populate({ path: 'farmerId', populate: { path: 'userId', select: '_id' } });
  if (!product) throw notFound('Product not found');

  notificationService.createNotification(product.farmerId.userId._id, {
    type: 'system',
    title: 'Listing removed',
    message: `Your listing "${product.productName}" was removed by an administrator: ${reason}`
  }).catch((err) => console.error('Failed to send product-removal notification:', err));

  await AuditLog.create({
    actorUserId: userId,
    action: 'REMOVE_PRODUCT',
    targetType: 'Product',
    targetId: product._id,
    details: { productName: product.productName, reason }
  });

  return product;
};

// @route PATCH /api/admin/products/:id/restore (Admin)
// Not called out by name in the batch plan, but ProductOversightTableView's
// existing UI already has a restore action for any non-Active row —
// leaving that button unwired while remove is wired would ship half a
// feature. Same shape as removeProduct, reversed; no reason required.
exports.restoreProduct = async (userId, productId) => {
  const product = await Product.findByIdAndUpdate(
    productId,
    { status: 'Active' },
    { new: true }
  ).populate({ path: 'farmerId', populate: { path: 'userId', select: '_id' } });
  if (!product) throw notFound('Product not found');

  notificationService.createNotification(product.farmerId.userId._id, {
    type: 'system',
    title: 'Listing restored',
    message: `Your listing "${product.productName}" has been restored and is live on POLA again.`
  }).catch((err) => console.error('Failed to send product-restore notification:', err));

  return product;
};
// ---------------------------------------------------------------------------
// Admin Portal Batch 8 — Order Oversight (Disputes)
// ---------------------------------------------------------------------------

// @route GET /api/admin/orders (Admin)
// Platform-wide order monitoring — unscoped by customer/farmer, unlike
// every other Order query in the codebase (GET /api/orders/mine and the
// Farmer portal's order pipeline are both scoped; this one deliberately
// isn't). Fetched unfiltered/paginated (default a generous limit) and
// filtered/searched client-side over that page — same pattern
// MarketplaceHub.jsx already uses for listAllProducts (see that file's
// loadProducts comment): OrderOversightKpis needs true overall counts and
// the table filters over the same fetch, so one call serves both.
//
// displayStatus flattens orderStatus/deliveryStatus/dispute state into the
// single status string OrderOversightTableView/Kpis/FilterBar already
// render ('Disputed' takes priority, then 'Delivered', then 'In Transit'
// for any active delivery-execution state, else the raw orderStatus as a
// fallback for anything not yet dispatched, e.g. 'Placed'/'Confirmed').
// 'Refund Requested' is a mock-only status with no real equivalent under
// the "refund is a dispute outcome, not a pending request" model (see
// Dispute.js's ADR) — that filter option in OrderOversightFilterBar simply
// never matches a real order, the same way Batch 7 left Promotions/Ads
// mock-only rather than forcing a data model that doesn't exist yet.
const IN_TRANSIT_DELIVERY_STATUSES = ['Assigned', 'PickedUp', 'InTransit'];

exports.listOrders = async (userId, { page = 1, limit = 200 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(200, Number(limit) || 200);
  const skip = (pageNum - 1) * limitNum;

  const [orders, total, disputedOrderIds] = await Promise.all([
    Order.find()
      .populate({ path: 'customerId', populate: { path: 'userId', select: 'firstName lastName' } })
      .populate({ path: 'farmerId', select: 'farmName', populate: { path: 'userId', select: 'firstName lastName' } })
      .sort({ createdAt: -1 })
      .skip(skip).limit(limitNum),
    Order.countDocuments(),
    Dispute.find({ status: { $in: ['Open', 'UnderReview'] } }).distinct('orderId')
  ]);

  const disputedSet = new Set(disputedOrderIds.map(String));

  const items = orders.map((o) => {
    let displayStatus;
    if (disputedSet.has(String(o._id))) displayStatus = 'Disputed';
    else if (o.orderStatus === 'Delivered') displayStatus = 'Delivered';
    else if (IN_TRANSIT_DELIVERY_STATUSES.includes(o.deliveryStatus)) displayStatus = 'In Transit';
    else displayStatus = o.orderStatus;

    return { ...o.toObject(), displayStatus };
  });

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// @route GET /api/admin/disputes (Admin)
exports.listDisputes = async (userId, { status, page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const filter = {};
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    Dispute.find(filter)
      .populate({ path: 'customerId', populate: { path: 'userId', select: 'firstName lastName' } })
      .populate({ path: 'farmerId', select: 'farmName', populate: { path: 'userId', select: 'firstName lastName' } })
      .sort({ createdAt: -1 })
      .skip(skip).limit(limitNum),
    Dispute.countDocuments(filter)
  ]);

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// @route GET /api/admin/disputes/:id (Admin)
exports.getDisputeDetail = async (userId, disputeId) => {
  const dispute = await Dispute.findById(disputeId)
    .populate({ path: 'customerId', populate: { path: 'userId', select: 'firstName lastName' } })
    .populate({ path: 'farmerId', select: 'farmName', populate: { path: 'userId', select: 'firstName lastName' } });
  if (!dispute) throw notFound('Dispute not found');
  return dispute;
};

// @route PATCH /api/admin/disputes/:id/resolve (Admin)
// status is 'Resolved' or 'Rejected' (enforced in adminValidator.js) —
// 'Open'/'UnderReview' are the dispute's own starting/in-progress states,
// not something an admin sets directly here. refundAmount defaults to 0
// (no refund granted); a positive refundAmount is what makes this dispute
// show up in the frontend's Refunds tab (see Dispute.js's ADR — refund is
// an outcome of resolution, not a separate pending-approval step, so
// there's no intermediate "refund requested" state to model).
//
// Both notifications are awaited (not fire-and-forget) — the batch plan's
// test for this needs the writes to have landed before it queries for
// them, same reasoning as the shared conventions note on this pattern.
exports.resolveDispute = async (userId, disputeId, { status, resolution, refundAmount = 0 }) => {
  const dispute = await Dispute.findById(disputeId)
    .populate({ path: 'customerId', populate: { path: 'userId', select: '_id' } })
    .populate({ path: 'farmerId', populate: { path: 'userId', select: '_id' } });
  if (!dispute) throw notFound('Dispute not found');

  dispute.status = status;
  dispute.resolution = resolution;
  dispute.refundAmount = refundAmount;
  await dispute.save();

  const message = refundAmount > 0
    ? `Dispute for order ${dispute.orderId} was resolved: ${resolution} (refund of ${refundAmount} issued)`
    : `Dispute for order ${dispute.orderId} was resolved: ${resolution}`;

  await Promise.all([
    notificationService.createNotification(dispute.customerId.userId._id, {
      type: 'system', title: 'Dispute resolved', message, relatedOrderId: dispute.orderId
    }).catch((err) => console.error('Failed to notify customer of dispute resolution:', err)),
    notificationService.createNotification(dispute.farmerId.userId._id, {
      type: 'system', title: 'Dispute resolved', message, relatedOrderId: dispute.orderId
    }).catch((err) => console.error('Failed to notify farmer of dispute resolution:', err))
  ]);

  await AuditLog.create({
    actorUserId: userId,
    action: 'RESOLVE_DISPUTE',
    targetType: 'Dispute',
    targetId: dispute._id,
    details: { status, resolution, refundAmount, orderId: dispute.orderId }
  });

  return dispute;
};

// ---------------------------------------------------------------------------
// Admin Portal Batch 9 (Part 2) — System Administration
// (Settings, Audit Log, Broadcast Notifications)
// ---------------------------------------------------------------------------

// Seeded once, lazily, the first time GET /api/admin/settings is called on
// an empty collection — mirrors the real default platform config values
// SystemSettingsPanel.jsx's mock data already showed, so the admin UI
// isn't blank on first load, but the actual values now live in Mongo and
// are genuinely editable, not hardcoded. Only fires when the collection is
// empty (insertMany, no upsert race handling needed — this endpoint is
// Admin-only and low-traffic).
const DEFAULT_SETTINGS = [
  { key: 'platform.deliveryFee', value: '350', description: 'Default delivery fee (LKR)' },
  { key: 'platform.commissionRate', value: '8%', description: 'Platform commission per order' },
  { key: 'verification.autoRejectDays', value: '30', description: 'Auto-reject pending verification after N days' },
  { key: 'payments.gateway', value: 'PayHere', description: 'Active payment gateway' }
];

// @route GET /api/admin/settings (Admin)
exports.getSettings = async (userId) => {
  const count = await SystemSetting.countDocuments();
  if (count === 0) await SystemSetting.insertMany(DEFAULT_SETTINGS);
  return SystemSetting.find().sort({ key: 1 });
};

// @route PATCH /api/admin/settings (Admin)
// Body is { key, value } — a flat store, so there's no :id segment (see
// the batch plan). Upserts on key: this also lets an admin introduce a new
// setting key that wasn't in DEFAULT_SETTINGS, not just edit an existing one.
exports.updateSetting = async (userId, { key, value }) => {
  const setting = await SystemSetting.findOneAndUpdate(
    { key },
    { $set: { value }, $setOnInsert: { description: '' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  await AuditLog.create({
    actorUserId: userId,
    action: 'UPDATE_SETTING',
    targetType: 'SystemSetting',
    targetId: setting._id,
    details: { key, value }
  });

  return setting;
};

// @route GET /api/admin/audit-log (Admin)
// Populates actorUserId's name so AuditLogTable/NotificationHistoryTable
// (frontend) don't need a second round trip per row — same reasoning as
// getPendingFarmers populating the owning User. `action` filter is what
// lets the frontend reuse this single endpoint for two different tables:
// AuditLogTable reads it unfiltered, NotificationHistoryTable reads it
// filtered to action=BROADCAST_NOTIFICATION (see broadcastNotification's
// comment below for why there's no separate notification-history model).
exports.getAuditLog = async (userId, { action, targetType, page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const filter = {};
  if (action) filter.action = action;
  if (targetType) filter.targetType = targetType;

  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actorUserId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip).limit(limitNum),
    AuditLog.countDocuments(filter)
  ]);

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// @route POST /api/admin/notifications/broadcast (Admin)
// audience is a Role.roleName ('Customer'/'Farmer'/'DeliveryPartner'/'Admin')
// or the literal string 'all'. Per the batch plan, this is the one place
// fire-and-forget notifications are fine to leave unawaited in bulk (the
// caller doesn't need every individual write to have landed before it
// returns) — still `.catch()` each one so a single failed write can't
// crash the process. recipientCount is computed up front (before firing)
// so it's available to log and to return to the caller even though the
// sends themselves race ahead unawaited.
exports.broadcastNotification = async (userId, { audience, title, message }) => {
  const userFilter = {};
  if (audience && audience !== 'all') {
    const roleDoc = await Role.findOne({ roleName: audience });
    if (!roleDoc) throw badRequest(`Unknown audience '${audience}'`);
    userFilter.roleId = roleDoc._id;
  }

  const recipients = await User.find(userFilter, '_id');
  recipients.forEach((recipient) => {
    notificationService.createNotification(recipient._id, {
      type: 'system', title, message
    }).catch((err) => console.error(`Failed to send broadcast notification to ${recipient._id}:`, err));
  });

  await AuditLog.create({
    actorUserId: userId,
    action: 'BROADCAST_NOTIFICATION',
    targetType: 'Broadcast',
    targetId: null,
    details: { audience, title, message, recipientCount: recipients.length }
  });

  return { audience, title, message, recipientCount: recipients.length };
};
