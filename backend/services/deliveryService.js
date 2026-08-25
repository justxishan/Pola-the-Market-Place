
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');
const DeliveryIssue = require('../models/DeliveryIssue');
const notificationService = require('./notificationService');
const { badRequest, notFound, conflict } = require('../utils/httpErrors');
const { getDeliveryPartnerOrThrow } = require('../utils/ownership');

// @route GET /api/delivery/me
//
// Batch 3 extension: DeliveryProfile.jsx's PersonalInfoForm needs
// User-level fields (firstName/email/mobileNumber/etc.) alongside the
// DeliveryPartner fields — AuthContext only ever carries
// {id, firstName, lastName, email, role, profileComplete} from login (see
// authService.loginUser), nothing richer. Populating and flattening here
// (rather than returning a nested { userId: {...} } shape) keeps every
// existing consumer's `profile.firstName`-style access working unchanged —
// this mirrors the flat shape the original deliveryPartnerProfile mock
// data already had, which every profile component was built against.
// Still read-only: this only adds fields to the response, it doesn't add
// any way to write them back (see PersonalInfoForm.jsx's own comment on
// why that gap stays open for now).
exports.getMyProfile = async (userId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);
  await partner.populate({
    path: 'userId',
    select: 'firstName lastName email mobileNumber alternatePhone dateOfBirth gender preferredLanguage address profilePicture'
  });

  const { userId: user, ...partnerFields } = partner.toObject();
  return { ...user, ...partnerFields, _id: partner._id, userId: user._id };
};

// PUT /api/delivery/me — the "fill in the rest" step after a light registration.
exports.completeProfile = async (userId, data) => {
  const partner = await DeliveryPartner.findOneAndUpdate(
    { userId },
    { ...data, profileComplete: true },
    { new: true, runValidators: true, upsert: false }
  );
  if (!partner) throw notFound('Delivery partner profile not found');
  return partner;
};

// ---------------------------------------------------------------------------
// Auth Redesign Batch B4 — Section-based profile completion
// ---------------------------------------------------------------------------
// Same pattern as farmerService's B4 additions: two independently-saveable/
// skippable sections (vehicle/license, bank), profileComplete derived and
// never reset back to false once already true.
const recomputeProfileComplete = (partner) => {
  const allSectionsDone = partner.vehicleDetailsComplete && partner.bankAccountComplete;
  if (!partner.profileComplete && allSectionsDone) {
    partner.profileComplete = true;
    return partner.save();
  }
  return partner;
};

// @route PATCH /api/delivery/me/vehicle-details (DeliveryPartner)
exports.updateVehicleDetails = async (userId, data) => {
  const partner = await DeliveryPartner.findOneAndUpdate(
    { userId },
    { ...data, vehicleDetailsComplete: true },
    { new: true, runValidators: true }
  );
  if (!partner) throw notFound('Delivery partner profile not found');
  return recomputeProfileComplete(partner);
};

// @route PATCH /api/delivery/me/bank-account (DeliveryPartner)
exports.updateBankAccount = async (userId, bankAccount) => {
  const partner = await DeliveryPartner.findOneAndUpdate(
    { userId },
    { bankAccount, bankAccountComplete: true },
    { new: true, runValidators: true }
  );
  if (!partner) throw notFound('Delivery partner profile not found');
  return recomputeProfileComplete(partner);
};

// ---------------------------------------------------------------------------
// Delivery Portal Batch 1 — Assignment Foundation + Pool/Queue
// ---------------------------------------------------------------------------

// Order.customerId/farmerId only store raw ObjectId refs — nothing in
// orderService populates them (its own farmer/customer views never needed
// to), so this is genuinely new here. A delivery partner needs a customer's
// name/phone for the drop-off and a farmer's name/address/phone for the
// pickup, which is why this batch populates two levels deep (Customer/Farmer
// -> their owning User) instead of leaving it to the frontend.
const DELIVERY_POPULATE = [
  { path: 'customerId', select: 'userId', populate: { path: 'userId', select: 'firstName lastName mobileNumber' } },
  { path: 'farmerId', select: 'userId farmName farmAddress', populate: { path: 'userId', select: 'mobileNumber' } }
];

async function attachItems(orders) {
  const orderIds = orders.map((o) => o._id);
  const items = await OrderItem.find({ orderId: { $in: orderIds } });
  return orders.map((order) => ({
    ...order.toObject(),
    items: items.filter((i) => String(i.orderId) === String(order._id))
  }));
}

async function loadPopulatedOrder(orderId) {
  const order = await Order.findById(orderId).populate(DELIVERY_POPULATE);
  const items = await OrderItem.find({ orderId: order._id });
  return { ...order.toObject(), items };
}

// Best-effort notification to both sides of the order (customer + farmer)
// about a delivery-assignment event. Looks each User up via the Customer/
// Farmer doc, same indirection orderService's notifyCustomer helper uses —
// kept local to this file rather than shared, since it notifies BOTH
// parties in one call where orderService's version only ever notifies one.
async function notifyOrderParticipants(order, title, message) {
  const [customer, farmer] = await Promise.all([
    Customer.findById(order.customerId).catch(() => null),
    Farmer.findById(order.farmerId).catch(() => null)
  ]);

  await Promise.all([
    customer
      ? notificationService.createNotification(customer.userId, {
          type: 'order', title, message, relatedOrderId: order._id
        }).catch((err) => console.error(`Failed to create '${title}' notification for customer:`, err.message))
      : null,
    farmer
      ? notificationService.createNotification(farmer.userId, {
          type: 'order', title, message, relatedOrderId: order._id
        }).catch((err) => console.error(`Failed to create '${title}' notification for farmer:`, err.message))
      : null
  ]);
}

// @route GET /api/delivery/pool
// Every PolaLogistics order a farmer has dispatched that no delivery
// partner has claimed yet. Deliberately NOT scoped to this partner — it's a
// shared pool, every Available partner sees the same set until one of them
// accepts. Requires the partner to be Available themselves; browsing the
// pool while Offline/On_Delivery doesn't make sense (you can't act on
// anything you'd see anyway).
exports.getAvailablePool = async (userId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);
  if (partner.availabilityStatus !== 'Available') {
    throw badRequest('Set your availability to Available to browse the delivery pool');
  }

  const orders = await Order.find({ deliveryStatus: 'Unassigned' })
    .populate(DELIVERY_POPULATE)
    .sort({ createdAt: 1 }); // oldest-dispatched first — first-come-first-served fairness

  return attachItems(orders);
};

// @route GET /api/delivery/assigned
// This partner's own active queue.
exports.getAssignedDeliveries = async (userId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);

  const orders = await Order.find({
    deliveryPartnerId: partner._id,
    deliveryStatus: { $in: ['Assigned', 'PickedUp', 'InTransit'] }
  }).populate(DELIVERY_POPULATE).sort({ createdAt: -1 });

  return attachItems(orders);
};

// @route GET /api/delivery/assigned/:id
// Scoped to { _id, deliveryPartnerId: partner._id } — BOLA-safe, same
// pattern as every other "touch one of mine" endpoint in this codebase. A
// pool order not yet claimed by this partner won't match this query, by
// design — the detail view is for something you're responsible for, not
// for previewing an unclaimed pool item (the pool list itself already
// carries everything needed to decide whether to accept it).
exports.getDeliveryById = async (userId, orderId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);

  const order = await Order.findOne({ _id: orderId, deliveryPartnerId: partner._id }).populate(DELIVERY_POPULATE);
  if (!order) throw notFound('Delivery not found');

  const items = await OrderItem.find({ orderId: order._id });
  return { ...order.toObject(), items };
};

// @route PATCH /api/delivery/assigned/:id/accept
// Race-safe claim: the `deliveryStatus: 'Unassigned'` clause in the filter
// is what makes concurrent accepts safe — if two partners hit this at the
// same instant, only one findOneAndUpdate call actually matches (the other
// gets null back, same as if the order had simply already been claimed).
exports.acceptAssignment = async (userId, orderId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);
  if (partner.availabilityStatus !== 'Available') {
    throw badRequest('Set your availability to Available before accepting a delivery');
  }

  const order = await Order.findOneAndUpdate(
    { _id: orderId, deliveryStatus: 'Unassigned' },
    { deliveryPartnerId: partner._id, deliveryStatus: 'Assigned' },
    { new: true }
  );
  if (!order) {
    throw conflict('This delivery is no longer available — it may have just been claimed by someone else');
  }

  await DeliveryPartner.updateOne({ _id: partner._id }, { availabilityStatus: 'On_Delivery' });

  await notifyOrderParticipants(
    order,
    'Delivery Assigned',
    'Your order has been picked up for delivery by a courier.'
  );

  return loadPopulatedOrder(order._id);
};

// @route PATCH /api/delivery/assigned/:id/reject
// Only meaningful for an order already Assigned to THIS partner who wants
// to hand it back — reverts it to Unassigned so it re-enters the pool for
// someone else (or the same partner, later). There's nothing to "reject" in
// the shared pool itself — a partner who doesn't want an unclaimed order
// just doesn't accept it; this is for un-claiming something already theirs.
exports.rejectAssignment = async (userId, orderId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);

  const order = await Order.findOneAndUpdate(
    { _id: orderId, deliveryPartnerId: partner._id, deliveryStatus: 'Assigned' },
    { deliveryPartnerId: null, deliveryStatus: 'Unassigned' },
    { new: true }
  );
  if (!order) throw notFound('Delivery not found or not currently assigned to you');

  await DeliveryPartner.updateOne({ _id: partner._id }, { availabilityStatus: 'Available' });

  return loadPopulatedOrder(order._id);
};

// ---------------------------------------------------------------------------
// Delivery Portal Batch 2 — In-Transit Execution (Pickup -> Delivered, Issues)
// ---------------------------------------------------------------------------

// Same shared transition-guard pattern as orderService.STATUS_TRANSITIONS —
// an illegal jump (e.g. trying to confirm delivery on a still-Assigned
// order) 400s instead of silently succeeding. Deliberately does NOT include
// 'Unassigned'/'Failed' as reachable targets here — those are reached via
// rejectAssignment/reportIssue, which are hand-off/abort actions rather than
// forward progress through this chain, and so intentionally bypass this guard
// (same reasoning STATUS_TRANSITIONS's customer-side cancelOrder bypasses it).
const DELIVERY_TRANSITIONS = {
  Assigned: ['PickedUp'],
  PickedUp: ['InTransit'],
  InTransit: ['Delivered'],
  Delivered: [],
  Unassigned: [],
  Failed: []
};

function assertValidDeliveryTransition(fromStatus, toStatus) {
  const allowed = DELIVERY_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) {
    throw badRequest(`Cannot move a delivery from '${fromStatus}' to '${toStatus}'`);
  }
}

// Shared internal helper — loads the order scoped to this partner, the same
// BOLA-safe { _id, deliveryPartnerId } pattern getDeliveryById/rejectAssignment
// use, so every Batch 2 mutation below rejects someone else's delivery with a
// 404 rather than leaking whether the order exists.
async function getOwnActiveOrderOrThrow(partnerId, orderId) {
  const order = await Order.findOne({ _id: orderId, deliveryPartnerId: partnerId });
  if (!order) throw notFound('Delivery not found or not assigned to you');
  return order;
}

// Notifies both sides of the order with DIFFERENT messages — unlike
// notifyOrderParticipants above (same message to both), delivery completion
// means something different to a customer ("it arrived") than to a farmer
// ("your part is done"), so this stays a separate helper rather than a third
// parameter bolted onto notifyOrderParticipants.
async function notifyDeliveryCompletion(order) {
  const [customer, farmer] = await Promise.all([
    Customer.findById(order.customerId).catch(() => null),
    Farmer.findById(order.farmerId).catch(() => null)
  ]);

  await Promise.all([
    customer
      ? notificationService.createNotification(customer.userId, {
          type: 'order', title: 'Order Delivered', message: 'Your order has been delivered.', relatedOrderId: order._id
        }).catch((err) => console.error("Failed to create 'Order Delivered' notification for customer:", err.message))
      : null,
    farmer
      ? notificationService.createNotification(farmer.userId, {
          type: 'order', title: 'Order Completed', message: 'Your order has been delivered to the customer.', relatedOrderId: order._id
        }).catch((err) => console.error("Failed to create 'Order Completed' notification for farmer:", err.message))
      : null
  ]);
}

// @route PATCH /api/delivery/assigned/:id/pickup — Assigned -> PickedUp
exports.markPickedUp = async (userId, orderId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);
  const order = await getOwnActiveOrderOrThrow(partner._id, orderId);

  assertValidDeliveryTransition(order.deliveryStatus, 'PickedUp');
  order.deliveryStatus = 'PickedUp';
  await order.save();

  return loadPopulatedOrder(order._id);
};

// @route PATCH /api/delivery/assigned/:id/in-transit — PickedUp -> InTransit
exports.markInTransit = async (userId, orderId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);
  const order = await getOwnActiveOrderOrThrow(partner._id, orderId);

  assertValidDeliveryTransition(order.deliveryStatus, 'InTransit');
  order.deliveryStatus = 'InTransit';
  await order.save();

  return loadPopulatedOrder(order._id);
};

// @route PATCH /api/delivery/assigned/:id/confirm — InTransit -> Delivered
//
// This is the sync point from the ADR in models/Order.js: reaching
// 'Delivered' here also flips the FARMER's orderStatus to 'Delivered' — the
// only place the two state machines touch. That, in turn, is what makes this
// order eligible for analyticsService's revenue totals (Farmer Batch 7 only
// counts Delivered orders) and for a customer to leave a review — closing a
// real gap, since nothing could ever reach 'Delivered' before this batch.
exports.confirmDelivery = async (userId, orderId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);
  const order = await getOwnActiveOrderOrThrow(partner._id, orderId);

  assertValidDeliveryTransition(order.deliveryStatus, 'Delivered');
  order.deliveryStatus = 'Delivered';
  order.orderStatus = 'Delivered';
  await order.save();

  await DeliveryPartner.updateOne({ _id: partner._id }, { availabilityStatus: 'Available' });

  await notifyDeliveryCompletion(order);

  return loadPopulatedOrder(order._id);
};

// Issue types that mean THIS partner can no longer complete the delivery,
// so it needs to go back to the pool for someone else (or the same partner,
// later) to retry — a vehicle breakdown, an unreachable customer, or a bad
// address all block completion outright. Everything else (damaged package,
// traffic/road closure, 'Other') is informational: worth a record for
// dispatch to see, but doesn't stop this partner from finishing the run.
const BLOCKING_ISSUE_TYPES = ['Vehicle Breakdown', 'Customer Unreachable', 'Wrong Address'];

// @route POST /api/delivery/assigned/:id/issues
exports.reportIssue = async (userId, orderId, { type, description } = {}) => {
  const partner = await getDeliveryPartnerOrThrow(userId);
  if (!type || !description) throw badRequest('Issue type and description are required');

  const order = await getOwnActiveOrderOrThrow(partner._id, orderId);

  const issue = await DeliveryIssue.create({
    orderId: order._id,
    deliveryPartnerId: partner._id,
    type,
    description
  });

  // Same revert-to-pool shape as rejectAssignment: deliveryPartnerId -> null,
  // deliveryStatus -> 'Unassigned', partner freed back up to Available.
  if (BLOCKING_ISSUE_TYPES.includes(type)) {
    await Order.updateOne(
      { _id: order._id, deliveryPartnerId: partner._id },
      { deliveryPartnerId: null, deliveryStatus: 'Unassigned' }
    );
    await DeliveryPartner.updateOne({ _id: partner._id }, { availabilityStatus: 'Available' });
  }

  return issue;
};

// @route GET /api/delivery/issues
// Not in the plan's original route list, but required to actually wire
// DeliveryIssues.jsx's IssueHistoryList/IssueKpis to real data instead of
// leaving them on deliveryMockData.js's issueReports — which is exactly the
// "half-wired is worse than honestly-still-mock" trap the top of this plan
// warns about. Small, same-shaped addition as every other "this partner's
// own X" list here (getAssignedDeliveries, getAvailablePool).
exports.getMyIssues = async (userId) => {
  const partner = await getDeliveryPartnerOrThrow(userId);
  return DeliveryIssue.find({ deliveryPartnerId: partner._id }).sort({ createdAt: -1 });
};

// ---------------------------------------------------------------------------
// Delivery Portal Batch 3 — History, Ratings, Profile, Notifications
// ---------------------------------------------------------------------------

// There is no ledger/payout entity in this codebase (see deliveryMockData.js's
// own comment: "the ER model has no ledger entity beyond per-order codAmount"),
// and no SystemSetting model yet either (that's an Admin-portal batch, not
// this one) to hold a real configurable delivery fee. Rather than invent a
// fake per-order amount with no backing, or drop "earnings" from the UI
// entirely, this is a deliberate, explicitly-flagged placeholder: a flat fee
// per completed delivery, using the exact number the Admin mock data already
// seeds as `platform.deliveryFee` (LKR 350) so the two portals agree once a
// real SystemSetting-backed fee exists to replace this constant.
const PLACEHOLDER_DELIVERY_FEE_LKR = 350;

// @route GET /api/delivery/history
// Delivered/Failed orders for this partner, paginated — same shape as
// Farmer's getInventoryLogs. Deliberately returns pre-shaped, UI-ready
// field names (deliveryId/orderId/customerName/dropoffAddress/completedDate/
// earnings/customerRating) rather than a raw populated Order, since the
// frontend's DeliveryHistoryTable/HistoryKpis were built against exactly
// that shape (minus `distance`, which is dropped — no geocoding exists in
// this codebase to produce a real one, and a fabricated number would be
// worse than the gap being visible).
exports.getDeliveryHistory = async (userId, { status, from, to, page = 1, limit = 20 } = {}) => {
  const partner = await getDeliveryPartnerOrThrow(userId);

  const filter = { deliveryPartnerId: partner._id, deliveryStatus: { $in: ['Delivered', 'Failed'] } };
  if (status && ['Delivered', 'Failed'].includes(status)) filter.deliveryStatus = status;
  if (from || to) {
    filter.updatedAt = {};
    if (from) filter.updatedAt.$gte = new Date(from);
    if (to) filter.updatedAt.$lte = new Date(to);
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate({ path: 'customerId', select: 'userId', populate: { path: 'userId', select: 'firstName lastName' } })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(filter)
  ]);

  const items = orders.map((order) => ({
    deliveryId: order._id,
    orderId: order._id,
    customerName: order.customerId?.userId
      ? `${order.customerId.userId.firstName} ${order.customerId.userId.lastName}`
      : 'Unknown Customer',
    dropoffAddress: `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`,
    completedDate: order.updatedAt,
    deliveryStatus: order.deliveryStatus,
    earnings: order.deliveryStatus === 'Delivered' ? PLACEHOLDER_DELIVERY_FEE_LKR : 0,
    customerRating: order.deliveryRating || null,
    customerRatingComment: order.deliveryRatingComment || null
  }));

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// @route PATCH /api/delivery/me/availability
// Only ever Available<->Offline — see availabilityUpdateSchema's comment
// for why On_Delivery is never accepted here.
exports.updateAvailability = async (userId, availabilityStatus) => {
  const partner = await DeliveryPartner.findOneAndUpdate(
    { userId },
    { availabilityStatus },
    { new: true, runValidators: true }
  );
  if (!partner) throw notFound('Delivery partner profile not found');
  return partner;
};

// @route POST /api/delivery/me/documents
// Mirrors farmerService.addVerificationDocument exactly — same multer
// middleware (backend/middlewares/upload.js), same $push-onto-array shape,
// just a different owning model/field (DeliveryPartner.identityVerificationDocuments
// instead of Farmer.verificationDocuments).
exports.addIdentityDocument = async (userId, documentUrl) => {
  const partner = await DeliveryPartner.findOneAndUpdate(
    { userId },
    { $push: { identityVerificationDocuments: documentUrl } },
    { new: true, runValidators: true }
  );
  if (!partner) throw notFound('Delivery partner profile not found');
  return partner;
};

// Internal — called by orderService.submitDeliveryRating right after a
// rating is saved onto the Order. Incremental running average: newAvg =
// (oldAvg*oldCount + rating) / (oldCount+1). Chosen over Farmer Batch 7's
// lazy-recompute-on-read approach because ratings genuinely arrive one at a
// time through a single dedicated endpoint — there's no wider "read" call
// site here that would need to recompute from scratch anyway, so keeping a
// running total is strictly less work than rescanning every Delivered order
// for this partner on every future profile fetch.
exports.recordRating = async (deliveryPartnerId, rating) => {
  const partner = await DeliveryPartner.findById(deliveryPartnerId);
  if (!partner) return; // best-effort — a rating shouldn't 500 if the partner record is somehow gone
  const newCount = partner.ratingCount + 1;
  const newAverage = (partner.averageRating * partner.ratingCount + rating) / newCount;
  await DeliveryPartner.updateOne(
    { _id: deliveryPartnerId },
    { averageRating: newAverage, ratingCount: newCount }
  );
};
