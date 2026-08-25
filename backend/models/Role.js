const mongoose = require('mongoose');

// Auth Redesign Batch B1. roleName's enum stays exactly the four real roles
// on purpose — "no role yet" is represented as User.roleId: null (see that
// field's comment in models/User.js), not as a fifth 'Unassigned' value
// here. Keeping this enum role-only means every existing `Role.findOne({
// roleName })` call and anything that iterates real roles never has to
// filter out a sentinel row, and nothing needs seeding for one.
const roleSchema = new mongoose.Schema({
  roleName: {
    type: String,
    required: true,
    unique: true,
    enum: ['Admin', 'Customer', 'Farmer', 'DeliveryPartner']
  },
  description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
