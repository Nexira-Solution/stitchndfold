/**
 * Seed default regional delivery partners into MongoDB `couriers` collection:
 *   - ST Courier    (Tamil Nadu — default)
 *   - Delhivery B2B (Other Indian states)
 *
 * Run with: node scripts/seed-couriers.js
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

const rootDir = path.resolve(__dirname, '..');
if (fs.existsSync(path.join(rootDir, '.env.local'))) {
  dotenv.config({ path: path.join(rootDir, '.env.local') });
}
dotenv.config({ path: path.join(rootDir, '.env') });

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('❌ Missing MONGODB_URI in .env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('✓ Connected to MongoDB');

  const CourierSchema = new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      trackingUrl: { type: String, default: '', trim: true },
      isDefault: { type: Boolean, default: false },
    },
    { timestamps: true }
  );

  const Courier = mongoose.models.Courier || mongoose.model('Courier', CourierSchema);

  const partners = [
    {
      name: 'ST Courier',
      trackingUrl: 'https://stcourier.com/track/shipment?awb={awb}',
      isDefault: true,
    },
    {
      name: 'Delhivery B2B',
      trackingUrl: 'https://www.delhivery.com/track/package/{awb}',
      isDefault: false,
    },
  ];

  for (const p of partners) {
    await Courier.findOneAndUpdate(
      { name: new RegExp(`^${p.name}$`, 'i') },
      { $set: p },
      { upsert: true, new: true }
    );
    console.log(`  ✓ ${p.name} (${p.isDefault ? 'Tamil Nadu · Default' : 'Other States'})`);
  }

  console.log('\n🎉 Seeded ST Courier & Delhivery B2B successfully!');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
