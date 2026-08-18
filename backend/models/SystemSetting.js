const mongoose = require('mongoose');

// Admin Portal Batch 9 (Part 2) — System Administration.
//
// Deliberately a flat key/value store, not a hand-modeled schema with one
// field per setting — SystemSettingsPanel.jsx/SettingEditModal.jsx already
// work generically over a list of { key, value, description } rows (see
// their existing mock data in adminMockData.js's systemSettings), and a
// flexible store means a new setting can be added later without a schema
// migration. `value` is a String on purpose (not Mixed) — every setting
// this admin UI edits today (a fee amount, a percentage, a day count, a
// gateway name) is entered and displayed as plain text; a caller that
// genuinely needs a typed value can still parse it on read.
const systemSettingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, trim: true },
  value: { type: String, required: true },
  description: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('SystemSetting', systemSettingSchema);
