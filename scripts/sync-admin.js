/**
 * Creates or syncs the Admin account in MongoDB using ADMIN_EMAIL and
 * ADMIN_PASSWORD from your existing .env file, and clears any lockouts.
 * Never logs credentials.
 *
 * Run with: node scripts/sync-admin.js
 */
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const rootDir = path.resolve(__dirname, '..');
if (fs.existsSync(path.join(rootDir, '.env.local'))) {
  dotenv.config({ path: path.join(rootDir, '.env.local') });
}
dotenv.config({ path: path.join(rootDir, '.env') });

async function main() {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('❌ Missing MONGODB_URI, ADMIN_EMAIL, or ADMIN_PASSWORD in .env');
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

  const AdminSchema = new mongoose.Schema(
    {
      name: String,
      email: { type: String, unique: true },
      passwordHash: String,
      role: String,
      failedAttempts: { type: Number, default: 0 },
      lockUntil: { type: Date, default: null },
    },
    { timestamps: true }
  );
  const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);

  const email = ADMIN_EMAIL.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const existing = await Admin.findOne({ email });
  if (!existing) {
    await Admin.create({
      name: 'Stitch & Fold Admin',
      email,
      passwordHash,
      role: 'owner',
      failedAttempts: 0,
      lockUntil: null,
    });
    console.log('✓ Created Admin account in MongoDB matching .env');
  } else {
    await Admin.updateOne(
      { _id: existing._id },
      { $set: { passwordHash, failedAttempts: 0, lockUntil: null } }
    );
    console.log('✓ Synced existing Admin account password & cleared lockouts from .env');
  }

  console.log('✓ Total admin accounts in DB:', await Admin.countDocuments());
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
