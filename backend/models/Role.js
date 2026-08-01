const mongoose = require('mongoose');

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