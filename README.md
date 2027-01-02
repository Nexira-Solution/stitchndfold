# Stitch & Fold — Thoughtfully Crafted Fashion Boutique

A full-stack, mobile-responsive e-commerce storefront and admin studio for **Stitch & Fold**, built with **Next.js 14 (App Router)**, **MongoDB / Mongoose**, **Cloudflare R2**, **Razorpay**, **Tailwind CSS**, and **Framer Motion**.

Designed around the Stitch & Fold logo palette — soft lilac-pearl (`#F5ECF5`), lavender blush (`#ECE0EC`), pearl surface (`#FCF9FC`), deep espresso (`#3A2A24`), copper-rose (`#B86F66`), and sage-olive (`#7D8669`) — paired with **Fraunces** editorial headings, **Outfit** body typography, and **Parisienne** script accents.

---

## Features

### Storefront
- **Home Page (`/`)**
  - Active non-expired **Coupon Marquee** banner above the navbar (scrolls left-to-right, loaded directly from MongoDB)
  - Backend-driven Hero Banner Carousel (`/admin/banners`, Cloudflare R2)
  - Continuously auto-scrolling single-row Category Showcase (uniform rounded frames, pauses on hover/drag)
  - Scalloped-arch **Our Handpicked Creations** product grid (2 columns on mobile, 4 columns on desktop)
  - Dynamic **Combo Offers**, **Customer Reviews**, and **Product Testimonials** video reels sections (shown when populated in DB)
  - Compact horizontal **The Art Behind Every Stitch** storytelling banner
  - Subtle **Ambient Glow** orbs and continuously flowing **Animated Wave Dividers** (respects `prefers-reduced-motion`)
- **Shop & Catalog (`/products`, `/category/[slug]`, `/search`)**
  - Filter drawer with category & arrival filters, sort dropdown, and pagination
  - Scalloped-arch product cards with wishlist toggle, hover alternate image swap, quick-add bag button, and mobile 3D flip quick-select
- **Product Details (`/product/[slug]`)**
  - Desktop `100vh`-balanced layout with snug vertical thumbnails and exact 3-lobe scalloped arch SVG image frame (`userSpaceOnUse` clip)
  - Color swatches, rounded-square size chips, sleeve/zip/pant/shawl add-ons, size chart modal, quantity pill, **Add to Cart** & **Buy Now**, lightbox zoom, related products, and customer reviews
  - **Per-colour × per-sleeve galleries** (up to **5 images** per sleeve option inside every colour variant; switching colour or `Full Sleeve` / `Half Sleeve` swaps the gallery and cart thumbnail immediately)
- **Cart (`/cart`) & Checkout (`/checkout`)**
  - Responsive 2-column layout (products left, sticky order summary right)
  - Live server price & stock quote sync, wholesale discount tiers, coupon validation
  - Admin-managed **Delivery Type** selector (`Normal Delivery — 7 days`, `Quick Delivery — 1–3 days`) with server-verified extra speed charges
  - Auto-assigned **Regional Delivery Partner** indicator (`Tamil Nadu` → **ST Courier**, other Indian states → **Delhivery B2B**), driven from `/admin/settings`
  - Domestic (**Razorpay**) and configurable international checkout, single-row payment selector
  - Order tracking (`/orders`), printable invoices (`/invoice/[orderId]`), and courier labels (`/courier-bill/[orderId]`)
- **Brand Pages & SEO**
  - Dedicated `/about`, `/contact` (live from `/admin/settings`), and `/bulk-enquiry` pages
  - Dynamic metadata, OpenGraph & Twitter cards, JSON-LD (`Organization`, `WebSite`, `ClothingStore`, `Product`), `robots.txt`, and `sitemap.xml`
- **Admin-Managed Footer & Shell**
  - Flat desktop navbar (`Home`, `All Products`, `About`, `Bulk Enquiry`, `Track Order`) with right-aligned mobile drawer
  - Live footer powered entirely by MongoDB `Settings` (`/admin/settings`, `noStore()`)

### Admin Studio (`/admin`)
- Protected by JWT cookie auth (`lb_admin_token`) via `middleware.js` and `app/admin/layout.js`
- Styled cohesively with the Stitch & Fold boutique theme (`Fraunces` + `Outfit` + logo-matched palette), with larger left-aligned mobile logo and right-side slide-in drawer
- **Dashboard:** Today / Weekly / Monthly sales KPIs, 14-day Recharts trend line, pending orders, top selling products, low stock alerts
- **Catalog & Operations:**
  - Products with **Variants — Colour, Sleeve & Images** directly below Product Details: up to **5 images per colour × sleeve** (`Full Sleeve`, `Half Sleeve`, `Elbow Sleeve`, `Sleeveless`), sleeve-required upload lock, compact square previews (`3` per row on mobile, `5` per row on desktop), and full inline validation summary
  - Categories, Size Charts, Combos, Banners, Reels, Reviews, Coupons, Couriers (`/admin/couriers` with live regional partner rules), Orders (auto-assigned partner badge + optional **Delhivery B2B** shipment creation), Inventory, Sales Reports (CSV export), AI Cofounder
- **Tabbed Store Settings (`/admin/settings`):** Clean 6-tab interface (**General**, **Delivery & Shipping**, **Wholesale**, **Footer & Links**, **YouTube Live**, **SEO** with live Google preview), sticky save bar & unsaved-changes badge. Controls store info, **Delivery Types & Speed Charges**, **Regional Delivery Partners** (Tamil Nadu / Other States / International), weight/state/international shipping rules, wholesale tiers, footer headings & links, YouTube live streams, and SEO metadata

---

## Tech Stack

- **Framework:** Next.js `14.2.35` (App Router), React `18.3.1`
- **Styling & Motion:** Tailwind CSS `3.4.7`, Framer Motion `14.14.0`, Lucide React
- **Database:** MongoDB + Mongoose `8.5.1`
- **Storage & Imaging:** Cloudflare R2 (`@aws-sdk/client-s3`), Cloudinary fallback, `sharp`
- **Payments:** Razorpay `2.9.4`
- **Auth:** `jsonwebtoken`, `bcryptjs`

---

## Getting Started

### 1. Prerequisites
- Node.js `18+`
- MongoDB Atlas connection string
- Cloudflare R2 bucket & API credentials (for uploading/serving product & banner images)
- Razorpay API keys (for online payments)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create `.env` in the project root (never commit `.env` to Git):

```env
MONGODB_URI=
JWT_SECRET=
NEXT_PUBLIC_SITE_NAME="Stitch & Fold"
NEXT_PUBLIC_SITE_URL=
ADMIN_EMAIL=
ADMIN_PASSWORD=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=

# Optional: Delhivery B2B API (for one-click non-Tamil Nadu B2B shipments)
# Docs: https://one.delhivery.com/developer-portal/documents/b2b/
DELHIVERY_B2B_BASE_URL=https://btob.api.delhivery.com
DELHIVERY_B2B_PICKUP="Stitch & Fold"
DELHIVERY_B2B_TOKEN=
# Or auto-login via username/password instead of a static token:
# DELHIVERY_B2B_USERNAME=
# DELHIVERY_B2B_PASSWORD=
```

### 4. Seed Initial Backend Data (Optional)
All scripts are idempotent (safe to re-run) and load credentials from `.env`:

```bash
# Sync / create the MongoDB Admin account from ADMIN_EMAIL & ADMIN_PASSWORD
node scripts/sync-admin.js

# Seed 6 categories, 15 products (uploads images to R2 if configured), and store settings
node scripts/seed-stitch-fold.js

# Compose, upload to R2, and seed 2 boutique hero banners
node scripts/seed-banners.js

# Populate editable footer headings & links in MongoDB Settings
node scripts/seed-footer-settings.js

# Seed default regional delivery partners (ST Courier & Delhivery B2B)
node scripts/seed-couriers.js

# Seed 2 sample Hand Gloves products (2 colours × Full/Half Sleeve × 5 R2 images each)
node scripts/seed-gloves-test.js
```

### 5. Run Locally
```bash
npm run dev
```

- **Storefront:** http://localhost:3000
- **Admin Login:** http://localhost:3000/admin/login

### Production Build
```bash
npm run build
npm start
```

---

## Project Structure

```text
app/
  (shop)/          Storefront routes (home, products, category, product, cart, checkout, contact, about, orders, wishlist, combo, search, invoice, courier-bill)
  admin/           Admin studio routes (dashboard, products, categories, size-charts, orders, inventory, combos, banners, reels, reviews, coupons, reports, cofounder, settings)
  api/             Backend REST route handlers (auth, catalog, cart, orders, payment, upload, reviews, reports, settings)
components/
  home/            Hero, BannerCarousel, CategoryShowcase, FeaturedCarousel
  admin/           AdminShell, ProductForm, StatusBadge, scanners & modals
  Decor.jsx        Botanical sprigs, stitch paths, sewing machine SVG, AmbientGlow, AnimatedWaveDivider
  CouponMarquee.jsx Left-to-right scrolling coupon banner above navbar
  Navbar.js        Flat navigation bar & right-side mobile drawer
  Footer.js        Admin Settings-driven boutique footer
  ProductCard.js   Scalloped-arch boutique product card with mobile 3D flip
models/            Mongoose schemas (Product, Category, Banner, Settings, Order, PendingOrder, Admin, Combo, Coupon, Courier, Reel, Review, SizeChart)
lib/               Database, auth, R2, Razorpay, Delhivery B2B, deliveryPartner, pricing, shipping, weight & utility helpers
public/            Brand logo (logo.png), favicon.ico & editorial imagery
scripts/           Seed & admin sync scripts
```

---

## Contact

- **Brand:** Stitch & Fold — *Thoughtfully Crafted*
- **Address:** Sumati, Pariha, 1B, 136/4, Jhansi Rani Street, Tellus Avenue Phase 1, Near APJ Abdul Kalam Park, Rajakilpakkam, Chennai - 600073, Tamil Nadu, India
- **Email:** stitchndfold@gmail.com
- **Phone:** +91 9791042354

Designed & Crafted by [Nexira Solution](https://www.nexirasolution.in).
