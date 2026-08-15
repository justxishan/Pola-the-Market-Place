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
  cancelledAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
