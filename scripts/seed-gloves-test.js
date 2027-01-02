/**
 * Stitch & Fold — Seed 2 Hand Gloves Test Products
 * Each product has 2 colours, BOTH Full Sleeve & Half Sleeve, and 5 distinct images per colour × sleeve.
 * Uploads all 40 images to Cloudflare R2 (when configured) and upserts into MongoDB.
 *
 * Run with: node scripts/seed-gloves-test.js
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

const PRODUCTS_DIR = path.join(rootDir, 'public', 'images', 'products');

async function buildFiveGalleryViews(baseFilename, prefix) {
  const srcPath = path.join(PRODUCTS_DIR, baseFilename);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing base image: ${srcPath}`);
  }

  const meta = await sharp(srcPath).metadata();
  const w = meta.width || 1024;
  const h = meta.height || 1024;
  const outFiles = [];

  // View 1: Original full studio view
  const v1 = `${prefix}-1.jpg`;
  if (path.join(PRODUCTS_DIR, v1) !== srcPath) {
    await sharp(srcPath).jpeg({ quality: 88 }).toFile(path.join(PRODUCTS_DIR, v1));
  }
  outFiles.push(v1);

  // View 2: Upper detail crop (fingers & palm / upper cuff)
  const v2 = `${prefix}-2.jpg`;
  await sharp(srcPath)
    .extract({
      left: Math.round(w * 0.1),
      top: Math.round(h * 0.04),
      width: Math.round(w * 0.8),
      height: Math.round(h * 0.65),
    })
    .resize(900, 1080, { fit: 'cover' })
    .jpeg({ quality: 86 })
    .toFile(path.join(PRODUCTS_DIR, v2));
  outFiles.push(v2);

  // View 3: Lower detail crop (sleeve / wrist cuff finish)
  const v3 = `${prefix}-3.jpg`;
  await sharp(srcPath)
    .extract({
      left: Math.round(w * 0.12),
      top: Math.round(h * 0.32),
      width: Math.round(w * 0.76),
      height: Math.round(h * 0.64),
    })
    .resize(900, 1080, { fit: 'cover' })
    .jpeg({ quality: 86 })
    .toFile(path.join(PRODUCTS_DIR, v3));
  outFiles.push(v3);

  // View 4: Close-up fabric & stitch macro
  const v4 = `${prefix}-4.jpg`;
  await sharp(srcPath)
    .extract({
      left: Math.round(w * 0.22),
      top: Math.round(h * 0.22),
      width: Math.round(w * 0.56),
      height: Math.round(h * 0.56),
    })
    .resize(900, 1080, { fit: 'cover' })
    .modulate({ brightness: 1.04, saturation: 1.08 })
    .jpeg({ quality: 86 })
    .toFile(path.join(PRODUCTS_DIR, v4));
  outFiles.push(v4);

  // View 5: Mirrored boutique editorial framing
  const v5 = `${prefix}-5.jpg`;
  await sharp(srcPath)
    .flop()
    .extract({
      left: Math.round(w * 0.05),
      top: Math.round(h * 0.05),
      width: Math.round(w * 0.9),
      height: Math.round(h * 0.9),
    })
    .resize(900, 1080, { fit: 'cover' })
    .modulate({ brightness: 0.98, saturation: 1.05 })
    .jpeg({ quality: 86 })
    .toFile(path.join(PRODUCTS_DIR, v5));
  outFiles.push(v5);

  return outFiles;
}

async function getR2Uploader() {
  const {
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET_NAME,
    R2_PUBLIC_URL,
  } = process.env;

  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
    console.log('ℹ R2 credentials not found — storing /images/products/... paths.');
    return async (filename) => `/images/products/${filename}`;
  }

  const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
  const publicBase = R2_PUBLIC_URL.replace(/\/+$/, '');

  return async (filename) => {
    const absPath = path.join(PRODUCTS_DIR, filename);
    const key = `stitch-fold/${filename}`;
    await client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: fs.readFileSync(absPath),
        ContentType: 'image/jpeg',
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );
    return `${publicBase}/${key}`;
  };
}

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('❌ Missing MONGODB_URI in .env');
    process.exit(1);
  }

  console.log('Generating 5 gallery views for each colour × sleeve...');
  const sets = {
    'yellow-full': await buildFiveGalleryViews('gloves-yellow-full-1.jpg', 'gloves-yellow-full'),
    'yellow-half': await buildFiveGalleryViews('gloves-yellow-half-1.jpg', 'gloves-yellow-half'),
    'red-full': await buildFiveGalleryViews('gloves-red-full-1.jpg', 'gloves-red-full'),
    'red-half': await buildFiveGalleryViews('gloves-red-half-1.jpg', 'gloves-red-half'),
    'pink-full': await buildFiveGalleryViews('gloves-pink-full-1.jpg', 'gloves-pink-full'),
    'pink-half': await buildFiveGalleryViews('gloves-pink-half-1.jpg', 'gloves-pink-half'),
    'olive-full': await buildFiveGalleryViews('gloves-olive-full-1.jpg', 'gloves-olive-full'),
    'olive-half': await buildFiveGalleryViews('gloves-olive-half-1.jpg', 'gloves-olive-half'),
  };

  console.log('Uploading 40 images...');
  const upload = await getR2Uploader();
  const urls = {};
  for (const [key, files] of Object.entries(sets)) {
    urls[key] = [];
    for (const f of files) {
      urls[key].push(await upload(f));
    }
    console.log(`  ✓ ${key}: ${urls[key].length} images uploaded`);
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('✓ Connected to MongoDB');

  const CategorySchema = new mongoose.Schema(
    {
      name: String,
      slug: { type: String, unique: true },
      image: String,
      description: String,
      sizes: [String],
      sortOrder: Number,
      isActive: Boolean,
    },
    { timestamps: true }
  );

  const VariantSchema = new mongoose.Schema(
    {
      color: String,
      colorHex: String,
      images: [String],
      sleeveImages: [
        {
          sleeve: String,
          images: [String],
        },
      ],
      price: Number,
      compareAtPrice: Number,
      sizes: [{ size: String, stock: Number, sku: String, price: Number }],
    },
    { _id: true }
  );

  const ProductSchema = new mongoose.Schema(
    {
      name: String,
      slug: { type: String, unique: true },
      sku: { type: String, unique: true },
      description: String,
      category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
      gender: { type: String, default: 'Women' },
      fabric: String,
      tags: [String],
      video: { type: String, default: '' },
      sleeveOptions: [String],
      zipOptions: [String],
      variants: [VariantSchema],
      basePrice: Number,
      rating: { type: Number, default: 0 },
      reviewCount: { type: Number, default: 0 },
      isBestSeller: Boolean,
      isTopSeller: Boolean,
      isActiveSeller: Boolean,
      isFeatured: Boolean,
      isActive: Boolean,
      isReadyToShip: Boolean,
      soldCount: Number,
      weight: { type: Number, default: 120 },
      seoTitle: String,
      seoDescription: String,
    },
    { timestamps: true }
  );

  const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
  const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);

  // Upsert Hand Gloves category
  const glovesCat = await Category.findOneAndUpdate(
    { slug: 'hand-gloves' },
    {
      $set: {
        name: 'Hand Gloves',
        slug: 'hand-gloves',
        image: urls['yellow-full'][0],
        description: 'Breathable handcrafted cotton and linen hand gloves in Full Sleeve and Half Sleeve styles.',
        sizes: ['S', 'M', 'L', 'Free Size'],
        sortOrder: 0,
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );
  console.log(`✓ Category ready: ${glovesCat.name}`);

  const PRODUCTS = [
    {
      name: 'Cotton UV Driving Hand Gloves',
      slug: 'cotton-uv-driving-hand-gloves',
      sku: 'HAND-GLOVES-0001',
      fabric: 'Breathable Pure Cotton',
      description:
        'Soft, breathable pure cotton UV-protection driving hand gloves tailored with delicate boutique stitching. Available in Mustard Yellow and Crimson Red — choose between Full Sleeve arm coverage or Half Sleeve wrist-length comfort.',
      tags: ['hand gloves', 'cotton', 'driving gloves', 'uv protection', 'full sleeve', 'half sleeve'],
      sleeveOptions: ['Full Sleeve', 'Half Sleeve'],
      variants: [
        {
          color: 'Yellow',
          colorHex: '#D8A638',
          images: urls['yellow-full'],
          sleeveImages: [
            { sleeve: 'Full Sleeve', images: urls['yellow-full'] },
            { sleeve: 'Half Sleeve', images: urls['yellow-half'] },
          ],
          price: 299,
          compareAtPrice: 449,
          sizes: [
            { size: 'S', stock: 20, sku: 'HG-YLW-S', price: 299 },
            { size: 'M', stock: 25, sku: 'HG-YLW-M', price: 299 },
            { size: 'L', stock: 18, sku: 'HG-YLW-L', price: 329 },
            { size: 'Free Size', stock: 30, sku: 'HG-YLW-FS', price: 299 },
          ],
        },
        {
          color: 'Red',
          colorHex: '#A62C37',
          images: urls['red-full'],
          sleeveImages: [
            { sleeve: 'Full Sleeve', images: urls['red-full'] },
            { sleeve: 'Half Sleeve', images: urls['red-half'] },
          ],
          price: 319,
          compareAtPrice: 479,
          sizes: [
            { size: 'S', stock: 18, sku: 'HG-RED-S', price: 319 },
            { size: 'M', stock: 22, sku: 'HG-RED-M', price: 319 },
            { size: 'L', stock: 15, sku: 'HG-RED-L', price: 349 },
            { size: 'Free Size', stock: 24, sku: 'HG-RED-FS', price: 319 },
          ],
        },
      ],
      basePrice: 299,
      isBestSeller: true,
      isTopSeller: true,
      isActiveSeller: true,
      isFeatured: true,
      isActive: true,
      isReadyToShip: true,
      soldCount: 34,
      weight: 120,
    },
    {
      name: 'Linen Soft Sun-Shield Gloves',
      slug: 'linen-soft-sun-shield-gloves',
      sku: 'HAND-GLOVES-0002',
      fabric: 'Washed Cotton Linen Blend',
      description:
        'Lightweight sun-shield gloves crafted in airy washed cotton-linen for gentle all-day comfort. Pick your favourite shade in Blush Pink or Sage Olive, and switch seamlessly between Full Sleeve and Half Sleeve fits.',
      tags: ['hand gloves', 'linen', 'sun protection', 'pastel', 'full sleeve', 'half sleeve'],
      sleeveOptions: ['Full Sleeve', 'Half Sleeve'],
      variants: [
        {
          color: 'Blush Pink',
          colorHex: '#E3A9AE',
          images: urls['pink-full'],
          sleeveImages: [
            { sleeve: 'Full Sleeve', images: urls['pink-full'] },
            { sleeve: 'Half Sleeve', images: urls['pink-half'] },
          ],
          price: 349,
          compareAtPrice: 499,
          sizes: [
            { size: 'S', stock: 16, sku: 'HG-PNK-S', price: 349 },
            { size: 'M', stock: 22, sku: 'HG-PNK-M', price: 349 },
            { size: 'L', stock: 14, sku: 'HG-PNK-L', price: 379 },
            { size: 'Free Size', stock: 28, sku: 'HG-PNK-FS', price: 349 },
          ],
        },
        {
          color: 'Sage Olive',
          colorHex: '#7D8669',
          images: urls['olive-full'],
          sleeveImages: [
            { sleeve: 'Full Sleeve', images: urls['olive-full'] },
            { sleeve: 'Half Sleeve', images: urls['olive-half'] },
          ],
          price: 349,
          compareAtPrice: 499,
          sizes: [
            { size: 'S', stock: 15, sku: 'HG-OLV-S', price: 349 },
            { size: 'M', stock: 20, sku: 'HG-OLV-M', price: 349 },
            { size: 'L', stock: 12, sku: 'HG-OLV-L', price: 379 },
            { size: 'Free Size', stock: 25, sku: 'HG-OLV-FS', price: 349 },
          ],
        },
      ],
      basePrice: 349,
      isBestSeller: false,
      isTopSeller: true,
      isActiveSeller: true,
      isFeatured: true,
      isActive: true,
      isReadyToShip: true,
      soldCount: 22,
      weight: 110,
    },
  ];

  for (const p of PRODUCTS) {
    const doc = await Product.findOneAndUpdate(
      { slug: p.slug },
      {
        $set: {
          ...p,
          category: glovesCat._id,
          gender: 'Women',
          seoTitle: `${p.name} | Stitch & Fold`,
          seoDescription: p.description.slice(0, 155),
        },
      },
      { upsert: true, new: true }
    );
    console.log(`  ✓ ${doc.sku} — ${doc.name} (${doc.variants.length} colours × 2 sleeves × 5 images)`);
  }

  console.log('\n🎉 Seeded 2 hand gloves test products successfully!');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
