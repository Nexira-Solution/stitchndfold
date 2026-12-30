import { dbConnect } from '@/lib/mongodb';
import Banner from '@/models/Banner';
import Product from '@/models/Product';
import Review from '@/models/Review';
import Combo from '@/models/Combo';
import Category from '@/models/Category';
import Reel from '@/models/Reel';
import BannerCarousel from '@/components/BannerCarousel';
import CategoryShowcase from '@/components/home/CategoryShowcase';
import FeaturedCarousel from '@/components/home/FeaturedCarousel';
import NewsletterPatch from '@/components/home/NewsletterPatch';
import Reveal from '@/components/Reveal';
import { BotanicalSprig, StitchPath, VintageSewingMachine, AmbientGlow, AnimatedWaveDivider } from '@/components/Decor';
import ReviewSection from '@/components/ReviewSection';
import ReelsSection from '@/components/ReelsSection';

import Link from 'next/link';
import Image from 'next/image';
import { formatINR } from '@/lib/utils';
import { toCardProduct } from '@/lib/cardProduct';
import {
  ArrowRight,
  Scissors,
  Leaf,
  Award,
  Truck,
  HeartHandshake,
  Layers,
  Ruler,
  Sparkles,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const FEATURED_LIMIT = 8;
const REELS_LIMIT = 10;

async function getData() {
  if (!process.env.MONGODB_URI) {
    return {
      banners: [],
      newArrivals: [],
      reviews: [],
      combos: [],
      categories: [],
      reels: [],
    };
  }
  try {
    await dbConnect();
    const [banners, newArrivals, reviews, combos, categories, reels] = await Promise.all([
      Banner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      Product.find({ isActive: true, isActiveSeller: true })
        .sort({ createdAt: -1 })
        .limit(FEATURED_LIMIT)
        .lean(),
      Review.find({ $or: [{ status: 'approved' }, { isApproved: true }], isFeatured: true })
        .populate('product', 'name')
        .limit(10)
        .lean(),
      Combo.find({ isActive: true }).sort({ createdAt: -1 }).limit(6).lean(),
      Category.find({ isActive: true, parent: null }).sort({ sortOrder: 1, name: 1 }).limit(10).lean(),
      Reel.find({ isActive: true })
        .sort({ sortOrder: 1, createdAt: -1 })
        .populate('product', 'name slug')
        .limit(REELS_LIMIT)
        .lean(),
    ]);

    return JSON.parse(
      JSON.stringify({
        banners,
        newArrivals,
        reviews,
        combos,
        categories,
        reels,
      })
    );
  } catch (err) {
    console.error('HomePage getData() error:', err?.message || err);
    return {
      banners: [],
      newArrivals: [],
      reviews: [],
      combos: [],
      categories: [],
      reels: [],
    };
  }
}

export default async function HomePage() {
  const { banners, newArrivals, reviews, combos, categories, reels } = await getData();
  const cardProducts = (newArrivals || []).map(toCardProduct);

  return (
    <div className="overflow-x-hidden bg-[#F5ECF5]">
      {/* ── 1. HERO (admin banners if configured, otherwise Stitch & Fold hero) ── */}
      <BannerCarousel banners={banners} />

      <AnimatedWaveDivider topColor="#F5ECF5" bottomColor="#F5ECF5" />

      {/* ── 2. BROWSE OUR CATEGORIES (auto-scrolling single row + glow) ── */}
      <CategoryShowcase categories={categories} />

      {/* ── 4. OUR HANDPICKED CREATIONS (hanging garment-tag cards) ── */}
      <section className="relative py-14 sm:py-20 bg-gradient-to-b from-[#F5ECF5] via-[#FCF9FC] to-[#F5ECF5]">
        <BotanicalSprig className="hidden lg:block absolute top-8 -left-8 w-40 opacity-55" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div className="text-center sm:text-left">
              <p className="font-script text-2xl sm:text-[28px] text-[#B86F66] leading-none mb-1">
                Our Handpicked
              </p>
              <h2 className="font-display font-bold text-4xl sm:text-5xl text-[#3A2A24] tracking-tight">
                Creations
              </h2>
              <StitchPath variant="arc" className="w-48 sm:w-64 h-6 mt-1 mx-auto sm:mx-0 opacity-75" />
            </div>

            <Link
              href="/products"
              className="self-center sm:self-end inline-flex items-center gap-2 rounded-full border border-[#3A2A24]/60 bg-[#FCF9FC] hover:bg-[#3A2A24] hover:text-[#F5ECF5] px-5 py-2 text-xs sm:text-sm font-medium text-[#3A2A24] transition-colors"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </Reveal>

          {cardProducts.length > 0 ? (
            <FeaturedCarousel products={cardProducts} />
          ) : (
            <div className="rounded-[28px] border border-dashed border-[#D59E96] bg-[#FCF9FC] p-10 sm:p-14 text-center max-w-2xl mx-auto shadow-soft">
              <Sparkles size={28} className="mx-auto text-[#B86F66] mb-3" strokeWidth={1.5} />
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2A24]">
                Fresh Creations Coming Soon
              </h3>
              <p className="mt-2 text-sm text-[#76605F] max-w-md mx-auto leading-relaxed">
                Our handcrafted collection loads live from the boutique catalogue. Connect your database or add new designs from the admin studio to display them here.
              </p>
              <Link href="/products" className="btn-stitched mt-6 text-sm">
                <span>Browse All Collections</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── 5. COMBO OFFERS (rendered dynamically when active combos exist) ── */}
      {combos?.length > 0 && (
        <section className="relative py-14 sm:py-20 bg-[#ECE0EC]/55 border-y border-dashed border-[#E3D4D9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center mb-10 sm:mb-12">
              <p className="font-script text-2xl text-[#B86F66] leading-none mb-1">Curated Pairings</p>
              <h2 className="font-display font-bold text-4xl sm:text-5xl text-[#3A2A24]">
                Combo <span className="italic text-[#9A564E]">Offers</span>
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {combos.map((c) => {
                const isColorPack = c.type === 'color-pack';
                const cheapestPack =
                  isColorPack && c.packOptions?.length
                    ? c.packOptions.reduce((min, p) => (p.price < min.price ? p : min), c.packOptions[0])
                    : null;

                const cover = c.images?.[0] || c.image;
                const displayPrice = isColorPack ? cheapestPack?.price ?? 0 : c.comboPrice;
                const originalPrice = isColorPack ? cheapestPack?.originalPrice ?? 0 : c.originalPrice;
                const savings = originalPrice > displayPrice ? originalPrice - displayPrice : 0;

                return (
                  <Link
                    key={c._id}
                    href={`/combo/${c.slug}`}
                    className="group flex flex-col overflow-hidden rounded-[26px] bg-[#FCF9FC] border border-[#E3D4D9] shadow-card transition-all duration-400 hover:-translate-y-1.5 hover:shadow-boutique hover:border-[#D59E96]"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden bg-[#ECE0EC]">
                      {cover ? (
                        <img
                          src={cover}
                          alt={c.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm text-[#76605F]">Combo set</div>
                      )}
                      {savings > 0 && (
                        <span className="absolute top-3 left-3 rounded-full bg-[#B86F66] px-3.5 py-1 text-xs font-semibold text-white shadow-sm border border-dashed border-white/60">
                          Save {formatINR(savings)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <h3 className="font-display font-bold text-2xl text-[#3A2A24] group-hover:text-[#9A564E] transition-colors">
                          {c.name}
                        </h3>
                        {c.description && (
                          <p className="mt-1.5 text-sm text-[#76605F] line-clamp-2">{c.description}</p>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="font-display font-bold text-2xl text-[#3A2A24]">{formatINR(displayPrice)}</span>
                          {originalPrice > displayPrice && (
                            <span className="text-sm text-[#76605F] line-through">{formatINR(originalPrice)}</span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECE0EC] px-4 py-1.5 text-xs font-medium text-[#9A564E] border border-[#E3D4D9] group-hover:bg-[#B86F66] group-hover:text-white group-hover:border-[#B86F66] transition-colors">
                          View pack <ArrowRight size={13} />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── 6. THE ART BEHIND EVERY STITCH (compact horizontal banner style on both desktop & mobile) ── */}
      <section className="py-6 sm:py-8 px-3 sm:px-6 lg:px-8 bg-[#F5ECF5]">
        <div className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-[22px] sm:rounded-[28px] border border-[#E3D4D9] bg-gradient-to-r from-[#ECE0EC]/90 via-[#FCF9FC] to-[#ECE0EC]/80 shadow-soft px-3.5 py-3.5 sm:px-6 sm:py-5 lg:px-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 sm:inset-2 rounded-[18px] sm:rounded-[22px] border border-dashed border-[#D59E96]/55"
            />
            <div className="relative z-10 flex flex-row items-center gap-3.5 sm:gap-6 lg:gap-8">
              {/* Left compact photo */}
              <div className="relative w-24 h-24 sm:w-40 sm:h-28 lg:w-52 lg:h-32 shrink-0 overflow-hidden rounded-[16px] sm:rounded-[22px] border border-[#FCF9FC] shadow-soft bg-[#ECE0EC]">
                <Image
                  src="/images/brand-story-atelier.jpg"
                  alt="Hand-embroidered blush floral linen with wooden thread spools and scissors"
                  fill
                  sizes="(max-width: 640px) 96px, (max-width: 1024px) 160px, 208px"
                  className="object-cover"
                />
              </div>

              {/* Center compact banner copy */}
              <div className="flex-1 min-w-0 text-left">
                <h2 className="font-display font-semibold text-base sm:text-2xl lg:text-3xl text-[#3A2A24] leading-tight">
                  The Art Behind Every{' '}
                  <span className="font-script font-normal text-[#B86F66] text-xl sm:text-3xl lg:text-4xl">
                    Stitch
                  </span>
                </h2>
                <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs lg:text-sm text-[#76605F] leading-snug line-clamp-2 max-w-lg">
                  From carefully selected fabrics to thoughtful detailing, each piece is crafted with passion and precision.
                </p>
                <div className="mt-2 sm:mt-3">
                  <Link href="/about" className="btn-olive group text-[11px] sm:text-xs px-4 py-1.5 sm:px-6 sm:py-2">
                    <span>Our Story</span>
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>

              {/* Right compact sewing machine illustration */}
              <div className="hidden sm:flex shrink-0 items-center justify-end pr-1">
                <VintageSewingMachine className="w-28 md:w-36 lg:w-44 opacity-90" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 8. CUSTOMER REVIEWS (if DB reviews exist) ── */}
      {reviews?.length > 0 && <ReviewSection reviews={reviews} />}

      {/* ── 9. VIDEO REELS (if configured) ── */}
      {reels?.length > 0 && (
        <div id="reels" className="scroll-mt-24">
          <ReelsSection reels={reels} />
        </div>
      )}

      {/* ── 10. STAY IN THE LOOP (stitched fabric patch) ── */}
      <NewsletterPatch />
    </div>
  );
}
