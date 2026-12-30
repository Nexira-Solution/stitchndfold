/**
 * Stitch & Fold Backend Seed Script (15 Products + 5 Categories + Global Settings)
 * Run with: node scripts/seed-stitch-fold.js
 *
 * Requirements:
 * - Place your existing .env (or .env.local) in the project root with MONGODB_URI.
 * - If R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, and R2_PUBLIC_URL
 *   are set, images from public/images/products/ are automatically uploaded to Cloudflare R2
 *   and their public R2 URLs are stored on each product variant.
 * - Otherwise, local /images/products/<file> paths are stored so products render immediately.
 * - Safe to re-run (uses upsert by slug).
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const slugify = require('slugify');

// Load .env.local first if present, then .env
const rootDir = path.resolve(__dirname, '..');
if (fs.existsSync(path.join(rootDir, '.env.local'))) {
  dotenv.config({ path: path.join(rootDir, '.env.local') });
}
dotenv.config({ path: path.join(rootDir, '.env') });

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
    return async (localRelPath) => localRelPath;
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

  return async (localRelPath) => {
    const absPath = path.join(rootDir, 'public', localRelPath.replace(/^\//, ''));
    if (!fs.existsSync(absPath)) {
      console.warn(`⚠ Missing local image ${absPath}, keeping path ${localRelPath}`);
      return localRelPath;
    }
    const ext = path.extname(absPath).toLowerCase();
    const contentType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    const key = `stitch-fold/${path.basename(absPath)}`;
    await client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: fs.readFileSync(absPath),
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );
    return `${publicBase}/${key}`;
  };
}

const CATEGORIES = [
  {
    name: 'Dresses & Outfits',
    slug: 'dresses-outfits',
    image: '/images/categories/dresses.jpg',
    description: 'Handcrafted floral dresses, linen midis, Anarkali sets, and graceful occasion gowns.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    sortOrder: 0,
  },
  {
    name: 'Kurtas & Sets',
    slug: 'kurtas-sets',
    image: '/images/products/embroidered-kurta.jpg',
    description: 'Embroidered handloom kurtas, straight-cut sets, and breathable chikankari tunics.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    sortOrder: 1,
  },
  {
    name: 'Fabrics & Materials',
    slug: 'fabrics-materials',
    image: '/images/categories/fabrics.jpg',
    description: 'Handpicked breathable cotton and handloom linen fabrics in soft pastel palettes.',
    sizes: ['1 Meter', '2 Meters', '3 Meters'],
    sortOrder: 2,
  },
  {
    name: 'Embroidery Crafts',
    slug: 'embroidery-crafts',
    image: '/images/categories/embroidery.jpg',
    description: 'Delicate hand-stitched floral hoops and linen needlework keepsakes.',
    sizes: ['Free Size'],
    sortOrder: 3,
  },
  {
    name: 'Bags & Accessories',
    slug: 'bags-accessories',
    image: '/images/categories/bags.jpg',
    description: 'Handcrafted floral embroidered tote bags and heirloom linen potli pouches.',
    sizes: ['Free Size'],
    sortOrder: 4,
  },
  {
    name: 'Home Decor',
    slug: 'home-decor',
    image: '/images/categories/decor.jpg',
    description: 'Soft embroidered linen cushions and handcrafted textile accents for serene spaces.',
    sizes: ['16x16 in', '18x18 in'],
    sortOrder: 5,
  },
];

const PRODUCTS = [
  {
    name: 'Floral Elegance Dress',
    slug: 'floral-elegance-dress',
    sku: 'SF-DRS-001',
    categorySlug: 'dresses-outfits',
    fabric: 'Breathable Handblock Cotton',
    description: 'A graceful flared dusty-rose floral cotton maxi dress with a soft gathered waist and boutique-finished seams — made for sunlit gatherings and effortless elegance.',
    tags: ['dress', 'floral', 'cotton', 'handcrafted', 'featured'],
    color: 'Dusty Rose',
    colorHex: '#B96867',
    price: 1499,
    compareAtPrice: 1999,
    image: '/images/categories/dresses.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isFeatured: true,
    isBestSeller: true,
    isReadyToShip: true,
    soldCount: 48,
  },
  {
    name: 'Linen Midi Dress',
    slug: 'linen-midi-dress',
    sku: 'SF-DRS-002',
    categorySlug: 'dresses-outfits',
    fabric: 'Pure Washed Linen',
    description: 'Timeless muted olive pleated midi dress tailored in airy washed linen with a flattering silhouette and gentle drape for everyday comfort.',
    tags: ['dress', 'linen', 'midi', 'olive', 'minimal'],
    color: 'Muted Olive',
    colorHex: '#68734E',
    price: 1599,
    compareAtPrice: 2099,
    image: '/images/categories/dresses.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isFeatured: true,
    isTopSeller: true,
    isReadyToShip: true,
    soldCount: 36,
  },
  {
    name: 'Pastel Anarkali Set',
    slug: 'pastel-anarkali-set',
    sku: 'SF-DRS-003',
    categorySlug: 'dresses-outfits',
    fabric: 'Cotton Silk Blend',
    description: 'Soft blush pink Anarkali set adorned with delicate ivory threadwork and paired with a feather-light sheer dupatta for festive occasions.',
    tags: ['anarkali', 'festive', 'pastel', 'embroidered', 'set'],
    color: 'Blush Pink',
    colorHex: '#D99B99',
    price: 2299,
    compareAtPrice: 2899,
    image: '/images/hero-mannequin.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isFeatured: true,
    isBestSeller: true,
    isReadyToShip: true,
    soldCount: 54,
  },
  {
    name: 'Ivory Blossom Gown',
    slug: 'ivory-blossom-gown',
    sku: 'SF-DRS-004',
    categorySlug: 'dresses-outfits',
    fabric: 'Handloom Cotton Silk',
    description: 'Warm ivory floor-length gown featuring hand-embroidered blush rose and olive vine detailing across the bodice with a sweeping fall.',
    tags: ['gown', 'ivory', 'embroidered', 'occasion', 'floral'],
    color: 'Warm Ivory',
    colorHex: '#F3E5DA',
    price: 2499,
    compareAtPrice: 3199,
    image: '/images/products/ivory-blossom-gown.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: true,
    isReadyToShip: true,
    soldCount: 29,
  },
  {
    name: 'Embroidered Kurta',
    slug: 'embroidered-kurta',
    sku: 'SF-KRT-005',
    categorySlug: 'kurtas-sets',
    fabric: 'Combed Handloom Cotton',
    description: 'A refined warm cream kurta highlighted with dainty pastel rose and gold floral embroidery along the yoke and cuffs.',
    tags: ['kurta', 'embroidered', 'cotton', 'cream', 'featured'],
    color: 'Cream Rose',
    colorHex: '#EBD9C8',
    price: 1799,
    compareAtPrice: 2299,
    image: '/images/products/embroidered-kurta.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isFeatured: true,
    isBestSeller: true,
    isReadyToShip: true,
    soldCount: 62,
  },
  {
    name: 'Rosewood Kurti & Pant Set',
    slug: 'rosewood-kurti-pant-set',
    sku: 'SF-KRT-006',
    categorySlug: 'kurtas-sets',
    fabric: 'Slub Cotton',
    description: 'Thoughtfully tailored dusty-rose straight kurti paired with crisp ivory tapered pants for effortless workwear and casual outings.',
    tags: ['kurti', 'pant-set', '2-piece', 'cotton', 'rose'],
    color: 'Rosewood',
    colorHex: '#974E50',
    price: 1699,
    compareAtPrice: 2199,
    image: '/images/hero-mannequin.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isFeatured: true,
    isTopSeller: true,
    isReadyToShip: true,
    soldCount: 41,
  },
  {
    name: 'Sage Handloom Kurta',
    slug: 'sage-handloom-kurta',
    sku: 'SF-KRT-007',
    categorySlug: 'kurtas-sets',
    fabric: 'Handloom Cotton',
    description: 'Cool sage-olive breathable handloom kurta accented with subtle ivory floral threadwork — understated luxury for warm days.',
    tags: ['kurta', 'handloom', 'sage', 'olive', 'dailywear'],
    color: 'Sage Olive',
    colorHex: '#7A8560',
    price: 1299,
    compareAtPrice: 1699,
    image: '/images/products/embroidered-kurta.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isFeatured: true,
    isReadyToShip: true,
    soldCount: 33,
  },
  {
    name: 'Blush Chikankari Tunic',
    slug: 'blush-chikankari-tunic',
    sku: 'SF-KRT-008',
    categorySlug: 'kurtas-sets',
    fabric: 'Soft Mul Cotton',
    description: 'Delicate peach-blush mul cotton tunic finished with scalloped edges and airy floral needlework inspired by artisanal traditions.',
    tags: ['tunic', 'chikankari', 'blush', 'mul-cotton'],
    color: 'Peach Blush',
    colorHex: '#E7BDB2',
    price: 1399,
    compareAtPrice: 1799,
    image: '/images/products/ivory-blossom-gown.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: true,
    isReadyToShip: true,
    soldCount: 27,
  },
  {
    name: 'Blush Handloom Linen Fabric',
    slug: 'blush-handloom-linen-fabric',
    sku: 'SF-FAB-009',
    categorySlug: 'fabrics-materials',
    fabric: 'Handloom Linen',
    description: 'Softly woven dusty-rose and blush handloom linen fabric yardage, ideal for bespoke kurtas, dresses, or heirloom table linens.',
    tags: ['fabric', 'linen', 'handloom', 'blush', 'yardage'],
    color: 'Dusty Blush',
    colorHex: '#DFB5AE',
    price: 599,
    compareAtPrice: 799,
    image: '/images/categories/fabrics.jpg',
    sizes: ['1 Meter', '2 Meters', '3 Meters'],
    isReadyToShip: true,
    soldCount: 21,
  },
  {
    name: 'Ivory Floral Cotton Fabric',
    slug: 'ivory-floral-cotton-fabric',
    sku: 'SF-FAB-010',
    categorySlug: 'fabrics-materials',
    fabric: 'Embroidered Cotton',
    description: 'Warm ivory cotton yardage speckled with tiny embroidered blush rosebuds and olive leaves for custom boutique tailoring.',
    tags: ['fabric', 'cotton', 'floral', 'embroidered', 'ivory'],
    color: 'Ivory Floral',
    colorHex: '#F4EAE0',
    price: 699,
    compareAtPrice: 899,
    image: '/images/brand-story-atelier.jpg',
    sizes: ['1 Meter', '2 Meters', '3 Meters'],
    isReadyToShip: true,
    soldCount: 18,
  },
  {
    name: 'Botanical Embroidery Hoop',
    slug: 'botanical-embroidery-hoop',
    sku: 'SF-EMB-011',
    categorySlug: 'embroidery-crafts',
    fabric: 'Natural Linen & Cotton Thread',
    description: 'Hand-stitched round wooden embroidery hoop featuring dusty pink roses and muted olive botanical stems on warm cream linen.',
    tags: ['embroidery', 'hoop', 'handcraft', 'gift', 'decor'],
    color: 'Natural Cream',
    colorHex: '#E9DCCE',
    price: 899,
    compareAtPrice: 1199,
    image: '/images/categories/embroidery.jpg',
    sizes: ['Free Size'],
    isReadyToShip: true,
    soldCount: 24,
  },
  {
    name: 'Wildflower Linen Panel',
    slug: 'wildflower-linen-panel',
    sku: 'SF-EMB-012',
    categorySlug: 'embroidery-crafts',
    fabric: 'Pure Linen',
    description: 'Artisanal cream linen needlework panel embroidered with delicate pastel wildflowers in rose, soft gold, and sage tones.',
    tags: ['embroidery', 'panel', 'wildflower', 'linen'],
    color: 'Warm Linen',
    colorHex: '#EAE0D2',
    price: 1099,
    compareAtPrice: 1399,
    image: '/images/brand-story-atelier.jpg',
    sizes: ['Free Size'],
    isReadyToShip: true,
    soldCount: 14,
  },
  {
    name: 'Floral Embroidered Tote Bag',
    slug: 'floral-embroidered-tote-bag',
    sku: 'SF-BAG-013',
    categorySlug: 'bags-accessories',
    fabric: 'Heavy Cotton Canvas',
    description: 'Sturdy cream canvas tote bag decorated with romantic hand-embroidered pink floral vines and warm tan shoulder straps.',
    tags: ['bag', 'tote', 'canvas', 'embroidered', 'floral'],
    color: 'Cream Canvas',
    colorHex: '#EFE4D7',
    price: 949,
    compareAtPrice: 1299,
    image: '/images/categories/bags.jpg',
    sizes: ['Free Size'],
    isBestSeller: true,
    isReadyToShip: true,
    soldCount: 39,
  },
  {
    name: 'Handcrafted Linen Potli Pouch',
    slug: 'handcrafted-linen-potli-pouch',
    sku: 'SF-BAG-014',
    categorySlug: 'bags-accessories',
    fabric: 'Blush Linen & Pearl Trim',
    description: 'Elegant blush-rose drawstring potli bag embellished with delicate floral embroidery and soft antique gold tassels.',
    tags: ['potli', 'pouch', 'festive', 'accessory', 'blush'],
    color: 'Blush Rose',
    colorHex: '#D9A3A0',
    price: 749,
    compareAtPrice: 999,
    image: '/images/categories/bags.jpg',
    sizes: ['Free Size'],
    isReadyToShip: true,
    soldCount: 31,
  },
  {
    name: 'Meadow Embroidered Cushion',
    slug: 'meadow-embroidered-cushion',
    sku: 'SF-DEC-015',
    categorySlug: 'home-decor',
    fabric: 'Heavyweight Cream Linen',
    description: 'Plump square cream linen cushion cover framed by a delicate hand-embroidered meadow border of blush blossoms and sage stems.',
    tags: ['cushion', 'home-decor', 'linen', 'embroidered', 'pillow'],
    color: 'Ivory Meadow',
    colorHex: '#EFE6DC',
    price: 899,
    compareAtPrice: 1199,
    image: '/images/categories/decor.jpg',
    sizes: ['16x16 in', '18x18 in'],
    isReadyToShip: true,
    soldCount: 22,
  },
];

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('❌ Missing MONGODB_URI in .env or .env.local. Add your MongoDB connection string and re-run.');
    process.exit(1);
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('✓ Connected to MongoDB');

  const uploadImage = await getR2Uploader();

  const CategorySchema = new mongoose.Schema(
    { name: String, slug: { type: String, unique: true }, image: String, description: String, sizes: [String], sortOrder: Number, isActive: Boolean },
    { timestamps: true }
  );
  const SettingsSchema = new mongoose.Schema({ key: { type: String, unique: true } }, { strict: false, timestamps: true });
  const VariantSchema = new mongoose.Schema(
    {
      color: String,
      colorHex: String,
      images: [String],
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
      variants: [VariantSchema],
      basePrice: Number,
      rating: Number,
      reviewCount: Number,
      isBestSeller: Boolean,
      isTopSeller: Boolean,
      isActiveSeller: Boolean,
      isFeatured: Boolean,
      isActive: Boolean,
      isReadyToShip: Boolean,
      soldCount: Number,
      seoTitle: String,
      seoDescription: String,
    },
    { timestamps: true }
  );

  const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
  const Settings = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);
  const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);

  // 1. Update global store settings for Stitch & Fold
  await Settings.findOneAndUpdate(
    { key: 'global' },
    {
      $set: {
        key: 'global',
        storeName: 'Stitch & Fold',
        tagline: 'Thoughtfully Crafted',
        whatsapp: '919791042354',
        phone: '9791042354',
        email: 'stitchndfold@gmail.com',
        address: 'Sumati, Pariha, 1B, 136/4, Jhansi Rani Street, Tellus Avenue Phase 1, Near APJ Abdul Kalam Park, Rajakilpakkam, Chennai - 600073',
        logo: '/logo.png',
        seoTitle: 'Stitch & Fold | Thoughtfully Crafted Fashion Boutique',
        seoDescription: 'Discover handcrafted fashion, carefully selected fabrics, embroidered kurtas, linen dresses and timeless boutique designs at Stitch & Fold, Chennai.',
      },
    },
    { upsert: true, new: true }
  );
  console.log('✓ Global settings updated for Stitch & Fold');

  // 2. Upsert categories
  const categoryMap = {};
  for (const c of CATEGORIES) {
    const imgUrl = await uploadImage(c.image);
    const cat = await Category.findOneAndUpdate(
      { slug: c.slug },
      { $set: { ...c, image: imgUrl, isActive: true } },
      { upsert: true, new: true }
    );
    categoryMap[c.slug] = cat;
  }
  console.log(`✓ Upserted ${CATEGORIES.length} Stitch & Fold categories`);

  // 3. Upsert all 15 products
  for (const p of PRODUCTS) {
    const cat = categoryMap[p.categorySlug];
    const imageUrl = await uploadImage(p.image);
    const slug = slugify(p.slug || p.name, { lower: true, strict: true });

    const sizes = p.sizes.map((s) => ({
      size: s,
      stock: 15,
      sku: `${p.sku}-${s.replace(/\s+/g, '').toUpperCase()}`,
      price: p.price,
    }));

    await Product.findOneAndUpdate(
      { slug },
      {
        $set: {
          name: p.name,
          slug,
          sku: p.sku,
          description: p.description,
          category: cat._id,
          gender: 'Women',
          fabric: p.fabric,
          tags: p.tags,
          variants: [
            {
              color: p.color,
              colorHex: p.colorHex,
              images: [imageUrl],
              price: p.price,
              compareAtPrice: p.compareAtPrice,
              sizes,
            },
          ],
          basePrice: p.price,
          isBestSeller: Boolean(p.isBestSeller),
          isTopSeller: Boolean(p.isTopSeller),
          isActiveSeller: true,
          isFeatured: Boolean(p.isFeatured),
          isActive: true,
          isReadyToShip: Boolean(p.isReadyToShip),
          soldCount: p.soldCount || 0,
          seoTitle: `${p.name} | Stitch & Fold`,
          seoDescription: p.description.slice(0, 155),
        },
      },
      { upsert: true, new: true }
    );
    console.log(`  ✓ ${p.sku} — ${p.name}`);
  }

  console.log('\n🎉 Seeded 15 Stitch & Fold products successfully!');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
