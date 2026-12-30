/**
 * Creates 2 wide boutique hero banners from existing Stitch & Fold editorial photos
 * using `sharp`, uploads them to Cloudflare R2, and seeds them into MongoDB `Banner`
 * collection so they are 100% backend-driven and editable from /admin/banners.
 *
 * Run with: node scripts/seed-banners.js
 */
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const sharp = require('sharp');

const rootDir = path.resolve(__dirname, '..');
if (fs.existsSync(path.join(rootDir, '.env.local'))) {
  dotenv.config({ path: path.join(rootDir, '.env.local') });
}
dotenv.config({ path: path.join(rootDir, '.env') });

const outDir = path.join(rootDir, 'public', 'images', 'banners');
fs.mkdirSync(outDir, { recursive: true });

async function roundedPhoto(relPath, width, height, radius = 32) {
  const abs = path.join(rootDir, 'public', relPath);
  const imgBuf = await sharp(abs)
    .resize(width, height, { fit: 'cover', position: 'top' })
    .toBuffer();

  const mask = Buffer.from(
    `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="white"/>
    </svg>`
  );

  return sharp(imgBuf)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function archPhoto(relPath, width, height) {
  const abs = path.join(rootDir, 'public', relPath);
  const imgBuf = await sharp(abs)
    .resize(width, height, { fit: 'cover', position: 'top' })
    .toBuffer();

  const mask = Buffer.from(
    `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <path d="M0,${width / 2} A${width / 2},${width / 2} 0 0 1 ${width},${width / 2} L${width},${height} L0,${height} Z" fill="white"/>
    </svg>`
  );

  return sharp(imgBuf)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function buildBanner1(destPath) {
  const W = 1600;
  const H = 760;

  // Warm luxury showroom background with soft arches & botanical corner flourish SVG
  const bgSvg = Buffer.from(
    `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F7E4DC"/>
          <stop offset="45%" stop-color="#FFF4EC"/>
          <stop offset="100%" stop-color="#ECD1C5"/>
        </linearGradient>
        <radialGradient id="glow" cx="56%" cy="42%" r="42%">
          <stop offset="0%" stop-color="#FFFBF6" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#EBD1C5" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#bg)"/>
      <rect width="${W}" height="${H}" fill="url(#glow)"/>
      <!-- Decorative classical boutique wainscoting arches -->
      <path d="M620,760 V220 A230,230 0 0 1 1080,220 V760 Z" fill="#974E50" fill-opacity="0.10" stroke="#C69B67" stroke-opacity="0.45" stroke-width="2"/>
      <path d="M645,760 V228 A205,205 0 0 1 1055,228 V760 Z" fill="none" stroke="#E6CFA8" stroke-opacity="0.7" stroke-width="3"/>
      <rect x="60" y="65" width="380" height="630" rx="190" fill="#FFF9F5" fill-opacity="0.35" stroke="#C69B67" stroke-opacity="0.3" stroke-width="1.5"/>
      <rect x="1150" y="65" width="380" height="630" rx="190" fill="#FFF9F5" fill-opacity="0.35" stroke="#C69B67" stroke-opacity="0.3" stroke-width="1.5"/>
      <!-- Soft bottom sheen -->
      <rect x="0" y="680" width="${W}" height="80" fill="#462923" fill-opacity="0.06"/>
    </svg>`
  );

  const pLeft = await archPhoto('images/products/embroidered-kurta.jpg', 330, 560);
  const pCenter = await archPhoto('images/hero-mannequin.jpg', 390, 620);
  const pRight = await archPhoto('images/products/ivory-blossom-gown.jpg', 330, 560);

  await sharp(bgSvg)
    .composite([
      { input: pLeft, left: 300, top: 170 },
      { input: pRight, left: 1090, top: 170 },
      { input: pCenter, left: 655, top: 110 },
    ])
    .jpeg({ quality: 88 })
    .toFile(destPath);
}

async function buildBanner2(destPath) {
  const W = 1600;
  const H = 760;

  const bgSvg = Buffer.from(
    `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F2DDD4"/>
          <stop offset="50%" stop-color="#FFF5EF"/>
          <stop offset="100%" stop-color="#E7D8CD"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#bg2)"/>
      <path d="M90,760 V210 A195,195 0 0 1 480,210 V760" fill="none" stroke="#C69B67" stroke-opacity="0.35" stroke-width="2"/>
      <path d="M560,760 V190 A240,240 0 0 1 1040,190 V760" fill="#68734E" fill-opacity="0.07" stroke="#C69B67" stroke-opacity="0.4" stroke-width="2"/>
      <path d="M1120,760 V210 A195,195 0 0 1 1510,210 V760" fill="none" stroke="#C69B67" stroke-opacity="0.35" stroke-width="2"/>
    </svg>`
  );

  const p1 = await roundedPhoto('images/brand-story-atelier.jpg', 430, 520, 34);
  const p2 = await archPhoto('images/categories/dresses.jpg', 390, 580);
  const p3 = await roundedPhoto('images/categories/fabrics.jpg', 380, 480, 34);

  await sharp(bgSvg)
    .composite([
      { input: p1, left: 260, top: 150 },
      { input: p3, left: 1090, top: 180 },
      { input: p2, left: 660, top: 130 },
    ])
    .jpeg({ quality: 88 })
    .toFile(destPath);
}

async function uploadToR2(absPath, key) {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
    return `/images/banners/${path.basename(absPath)}`;
  }
  const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  });
  await client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: fs.readFileSync(absPath),
      ContentType: 'image/jpeg',
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );
  return `${R2_PUBLIC_URL.replace(/\/+$/, '')}/${key}`;
}

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('Missing MONGODB_URI in .env');
    process.exit(1);
  }

  const b1Path = path.join(outDir, 'stitch-fold-banner-1.jpg');
  const b2Path = path.join(outDir, 'stitch-fold-banner-2.jpg');

  console.log('Composing wide Stitch & Fold boutique banners...');
  await buildBanner1(b1Path);
  await buildBanner2(b2Path);
  console.log('✓ Composed 2 wide 1600x760 banners');

  console.log('Uploading banners to Cloudflare R2...');
  const url1 = await uploadToR2(b1Path, 'stitch-fold/banner-1.jpg');
  const url2 = await uploadToR2(b2Path, 'stitch-fold/banner-2.jpg');
  console.log('✓ Banner 1:', url1);
  console.log('✓ Banner 2:', url2);

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

  const BannerSchema = new mongoose.Schema(
    {
      title: String,
      subtitle: String,
      image: String,
      mobileImage: String,
      link: String,
      buttonText: String,
      sortOrder: Number,
      isActive: Boolean,
    },
    { timestamps: true }
  );
  const Banner = mongoose.models.Banner || mongoose.model('Banner', BannerSchema);

  // Replace any legacy banners with the 2 fresh Stitch & Fold banners
  await Banner.deleteMany({});
  await Banner.insertMany([
    {
      title: 'Timeless Handcrafted & Everyday Edit',
      subtitle: 'Featured Collection',
      image: url1,
      mobileImage: url1,
      link: '/products',
      buttonText: 'Explore Collection',
      sortOrder: 0,
      isActive: true,
    },
    {
      title: 'The Art of Thoughtful Tailoring',
      subtitle: 'Artisanal Boutique',
      image: url2,
      mobileImage: url2,
      link: '/about',
      buttonText: 'Our Story',
      sortOrder: 1,
      isActive: true,
    },
  ]);

  console.log('✓ Seeded 2 Stitch & Fold banners into MongoDB Banner collection!');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Banner seed error:', err);
  process.exit(1);
});
