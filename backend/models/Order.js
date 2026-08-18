const mongoose = require('mongoose');

// ADR — Phase 2 / Step 2.1 (multi-farmer order architecture, see
// pola-backend-roadmap-v2.md §1.3 / §2.1).
//
// Decision: an Order belongs to exactly ONE farmer. A cart spanning
// multiple farmers is split at checkout time into one Order per farmer
// (industry-standard pattern for multi-vendor marketplaces — e.g. Shopify's
// "split cart", Vendure's OrderSellerStrategy.splitOrder — customer sees
// one cart/checkout, backend creates N orders). This was chosen over
// keeping one Order with a per-item fulfillment status because:
//   - orderStatus (Placed/Confirmed/Preparing/OutForDelivery/Delivered/
//     Cancelled) is a real state machine each farmer needs to drive
//     independently — Farmer A finishing "Preparing" shouldn't be blocked
//     on or entangled with Farmer B's items.
//   - Delivery assignment (Phase 3) is naturally per-farmer/per-pickup-
//     location anyway — a single DeliveryPartner run rarely covers two
//     unrelated farms in one trip.
//   - It keeps every existing query in this file (and cancelOrder's
//     restock logic) correct with zero changes — an Order's items already
//     all belong to one farmer once split, so nothing here needed to
//     become farmer-aware after the fact.
//
// `checkoutGroupId` links orders that were created together from one
// checkout (one per farmer in that cart), purely for the frontend to show
// "this checkout also created N other order(s)" — it has no effect on
// fulfillment logic. It's set even when a checkout only produces one order,
// so the field is always populated and callers never have to branch on
// "does this order have a group or not."
//
// ADR — Delivery Portal Batch 1 (deliveryMethod / deliveryPartnerId /
// deliveryStatus).
//
// Why a separate deliveryStatus instead of extending orderStatus: orderStatus
// is the FARMER's state machine and is driven entirely by the farmer up to
// 'OutForDelivery'. Delivery execution (assigned -> picked up -> in transit
// -> delivered) is a DIFFERENT actor's state machine layered on top of one
// specific orderStatus value ('OutForDelivery'). Keeping them separate means
// orderService's STATUS_TRANSITIONS guard doesn't need to know anything
// about delivery partners, and deliveryService's own transition guard
// doesn't need to know anything about Preparing/Confirmed. The two sync at
// exactly one point: when deliveryStatus reaches 'Delivered', orderService
// also flips orderStatus to 'Delivered' — the only place they touch.
//
// Pool model, not manager-assigned: matches the original spec ("delivery
// partners can accept/reject assignments") and the frontend's existing
// AcceptRejectModal.jsx. When a farmer dispatches an order (orderStatus ->
// 'OutForDelivery'), deliveryStatus flips from 'NotApplicable' to
// 'Unassigned' and the order becomes visible in every available delivery
// partner's pool. First partner to accept claims it (deliveryPartnerId set,
// deliveryStatus -> 'Assigned'); it disappears from everyone else's pool.
// 'SelfPickup' orders never enter the pool (deliveryStatus stays
// 'NotApplicable' for their whole lifecycle) — no delivery partner is ever
// involved for those. placeOrder doesn't currently collect deliveryMethod
// from the customer either; it defaults to 'PolaLogistics' for now, wiring
// the customer-side choice is future work.
const orderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true, index: true },
  checkoutGroupId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  totalAmount: { type: Number, required: true, min: 0 },
  deliveryAddress: {
    receiverName: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    district: { type: String, required: true },
    province: { type: String, required: true },
    postalCode: { type: String, required: true }
  },
  paymentMethod: { type: String, enum: ['COD', 'Card'], default: 'COD' },
  orderStatus: {
    type: String,
    enum: ['Placed', 'Confirmed', 'Preparing', 'OutForDelivery', 'Delivered', 'Cancelled'],
    default: 'Placed',
    index: true
  },
  notes: { type: String },
  // Phase 1 / Step 2 (Cancel Order): only set when orderStatus is 'Cancelled'.
  cancelReason: { type: String },
  cancelledAt: { type: Date },
  // Delivery Portal Batch 1 — see the ADR above.
  deliveryMethod: { type: String, enum: ['SelfPickup', 'PolaLogistics'], default: 'PolaLogistics' },
  deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryPartner', default: null, index: true },
  deliveryStatus: {
    type: String,
    enum: ['NotApplicable', 'Unassigned', 'Assigned', 'PickedUp', 'InTransit', 'Delivered', 'Failed'],
    default: 'NotApplicable',
    index: true
  },
  // Delivery Portal Batch 3. Customer-submitted, once, only once orderStatus
  // is 'Delivered' (see orderService.submitDeliveryRating). Kept directly on
  // Order rather than a new collection — same reasoning as cancelReason/
  // cancelledAt above: this is a simple single-rating-per-order MVP, not a
  // reviews system, so a new collection would be overhead with no payoff yet.
  deliveryRating: { type: Number, min: 1, max: 5, default: null },
  deliveryRatingComment: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);