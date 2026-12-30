/**
 * Populates the editable Footer fields inside MongoDB Settings (key: 'global')
 * so /admin/settings opens pre-filled with Stitch & Fold's complete footer config.
 * Run once with: node scripts/seed-footer-settings.js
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
  const SettingsSchema = new mongoose.Schema({ key: { type: String, unique: true } }, { strict: false, timestamps: true });
  const Settings = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);

  await Settings.findOneAndUpdate(
    { key: 'global' },
    {
      $set: {
        tagline: 'Thoughtfully Crafted',
        email: 'stitchndfold@gmail.com',
        phone: '+91 9791042354',
        footerDescription:
          'Discover handcrafted fashion, carefully selected fabrics, embroidered kurtas, linen dresses and timeless boutique designs at Stitch & Fold, Chennai.',
        footerCategoriesTitle: 'Shop',
        footerExploreTitle: 'Explore',
        footerSupportTitle: 'Customer Care',
        footerContactTitle: 'Visit & Contact',
        footerExploreLinks: [
          { label: 'Home', href: '/' },
          { label: 'All Products', href: '/products' },
          { label: 'Combo Offers', href: '/combo' },
          { label: 'About', href: '/about' },
          { label: 'Contact', href: '/contact' },
        ],
        footerSupportLinks: [
          { label: 'Track Order', href: '/orders' },
          { label: 'Shopping Bag', href: '/cart' },
          { label: 'Wishlist', href: '/wishlist' },
          { label: 'Bulk Enquiry', href: '/bulk-enquiry' },
        ],
        footerCopyright: '',
        footerCreditText: 'Nexira Solution',
        footerCreditUrl: 'https://www.nexirasolution.in',
      },
    },
    { upsert: true, new: true }
  );

  console.log('✓ Seeded complete Stitch & Fold footer settings into MongoDB!');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
