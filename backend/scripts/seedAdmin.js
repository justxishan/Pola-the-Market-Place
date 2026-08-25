// One-off script to create the first Admin account.
//
// Needed because there's no public self-service way to create an Admin
// account: the old POST /api/auth/register endpoint never allowed
// roleName: 'Admin' (see pola-backend-roadmap.md §2.1 — that hole let
// anyone self-register as an Admin), and Auth Redesign Batch F9 retired
// that endpoint entirely. Run this once per environment to bootstrap the
// first admin user; the protected POST /api/admin/users (Admin-only)
// endpoint for creating additional admins afterward now exists —
// adminService.createAdmin — see that file's own comment.
//
// Usage (run from backend/):
//   ADMIN_EMAIL=admin@pola.lk ADMIN_PASSWORD='Str0ng!Pass' \
//   ADMIN_FIRST_NAME=Pola ADMIN_LAST_NAME=Admin ADMIN_MOBILE=+94700000000 \
//   node scripts/seeds/seedAdmin.js
//
// (or `npm run seed:admin` with the same env vars set)
//
// All ADMIN_* values are read from the environment (or a .env file) rather
// than hardcoded, so no real credentials ever land in source control.
require('dotenv').config();
const connectDB = require('../../config/db');

const Role = require('../../models/Role');
const User = require('../../models/User');
const Admin = require('../../models/Admin');
const { hashPassword } = require('../../utils/authUtils');

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const firstName = process.env.ADMIN_FIRST_NAME || 'Pola';
  const lastName = process.env.ADMIN_LAST_NAME || 'Admin';
  const mobileNumber = process.env.ADMIN_MOBILE || '+94700000000';

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.');
    process.exit(1);
  }

  try {
    await connectDB();

    const role = await Role.findOne({ roleName: 'Admin' });
    if (!role) {
      throw new Error("Role 'Admin' does not exist — run seedRoles.js first.");
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      console.log(`A user with email ${email} already exists — nothing to do.`);
      process.exit(0);
    }

    const hashedPassword = await hashPassword(password);
    const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'admin';

    const user = await User.create({
      roleId: role._id,
      username,
      firstName,
      lastName,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      mobileNumber,
      termsAccepted: true,
      emailVerified: true
    });

    await Admin.create({ userId: user._id, department: 'General Administration' });

    console.log(`Admin account created for ${email}. Store the password securely — it is not recoverable from here.`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedAdmin();
