'use client';

import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Star,
  ShoppingBag,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { getSizeStock, getCombinedStock } from '@/lib/stock';
import { normalizeSizeChart } from '@/lib/sizeChart';
import { useCart } from '@/components/CartContext';
import { useWishlist } from '@/components/WhishlistContext';
import { BotanicalSprig } from '@/components/Decor';
import ColorSizeSelector from '@/components/ColorSizeSelector';
import RelatedProducts from '@/components/RelatedProducts';
import ProductReviewsSection from '@/components/ProductReviewsSection';
import toast from 'react-hot-toast';

const SizeChartModal = dynamic(() => import('@/components/SizeChartModal'), { ssr: false });
const Lightbox = dynamic(() => import('@/components/Lightbox'), { ssr: false });

/**
 * Exact symmetrical 3-lobe trefoil arch with crisp rounded-flat bottom base
 * matching the uploaded Product Details frame reference (viewBox 0 0 420 500).
 *
 * Outer contour traced clockwise from top center (210, 6):
 *  - Broad center dome arch -> subtle inward shoulder cusp at y=58
 *  - Rounded upper side shoulder -> soft cusp at y=132
 *  - Tall smooth outer side curve bulging gently around mid-height
 *  - Clean flat horizontal base at y=492 with softly rounded bottom corners
 */
const OUTER_ARCH_PATH =
  'M210,6 C256,6 292,28 308,58 C346,60 378,86 382,130 C406,154 414,198 412,248 L412,418 C412,462 396,492 348,492 L72,492 C24,492 8,462 8,418 L8,248 C6,198 14,154 38,130 C42,86 74,60 112,58 C128,28 164,6 210,6 Z';

/**
 * Matching inner photo contour inset smoothly ~13px inside OUTER_ARCH_PATH
 * so the white/ivory mat border stays uniform around every curve and bottom edge.
 */
const INNER_ARCH_PATH =
  'M210,19 C250,19 282,38 297,66 C332,68 364,91 369,134 C392,157 400,198 398,248 L398,416 C398,452 385,479 346,479 L74,479 C35,479 22,452 22,416 L22,248 C20,198 28,157 51,134 C56,91 88,68 123,66 C138,38 170,19 210,19 Z';

export default function ProductClient({ data }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { product, reviews, related } = data;

  const [activeVariant, setActiveVariant] = useState(product.variants?.[0] ?? null);
  const [activeImage, setActiveImage] = useState(0);
  const [activeSize, setActiveSize] = useState(
    () => product.variants?.[0]?.sizes?.find((s) => (s.stock || 0) > 0)?.size || ''
  );
  const [activeSleeve, setActiveSleeve] = useState(() => product.sleeveOptions?.[0] || '');
  const [activeZip, setActiveZip] = useState('');
  const [activePantId, setActivePantId] = useState('');
  const [activeShawlId, setActiveShawlId] = useState('');
  const [qty, setQty] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  const wished = isWishlisted(product._id);
  const clipId = `sf-scallop-arch-${String(product._id || 'p').replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    setMounted(true);
  }, []);

  const images = useMemo(() => {
    const baseImages = (activeVariant?.images || []).filter(Boolean);
    if (activeSleeve && Array.isArray(activeVariant?.sleeveImages)) {
      const match = activeVariant.sleeveImages.find((entry) => entry?.sleeve === activeSleeve);
      const sleeveImgs = (match?.images || []).filter(Boolean);
      if (sleeveImgs.length > 0) return sleeveImgs;
    }
    return baseImages;
  }, [activeVariant, activeSleeve]);
  const mediaList = useMemo(() => {
    const list = images.map((src) => ({ type: 'image', src }));
    if (product.video) list.push({ type: 'video', src: product.video });
    return list;
  }, [images, product.video]);

  const activeMedia = mediaList[activeImage] || mediaList[0] || null;
  const variantPrice = activeVariant?.price || 0;
  const sizeEffectivePrice = (s) => (Number(s?.price) > 0 ? Number(s.price) : variantPrice);
  const selectedSizeObj = activeVariant?.sizes?.find((s) => s.size === activeSize);
  const sizePrices = (activeVariant?.sizes || []).map(sizeEffectivePrice);
  const pricesVary = sizePrices.some((p) => p !== sizePrices[0]);
  const showFrom = !selectedSizeObj && pricesVary;
  const currentBasePrice = selectedSizeObj
    ? sizeEffectivePrice(selectedSizeObj)
    : pricesVary
    ? Math.min(...sizePrices)
    : variantPrice;
  const compareBase = activeVariant?.compareAtPrice > currentBasePrice ? activeVariant.compareAtPrice : 0;
  const discount = compareBase ? Math.round(((compareBase - currentBasePrice) / compareBase) * 100) : 0;

  const normalizedSizeChart = useMemo(
    () => normalizeSizeChart(product.sizeChart, product.category, product.sizeChartTable),
    [product.sizeChart, product.category, product.sizeChartTable]
  );
  const showSizeChartButton = Boolean(normalizedSizeChart.enabled);

  const selectedSizeStock = getSizeStock(activeVariant, activeSize);
  const sizeOutOfStock = !!activeSize && selectedSizeStock <= 0;

  const selectedPant = useMemo(
    () => product.pantOptions?.find((p) => p._id === activePantId) || null,
    [product.pantOptions, activePantId]
  );
  const selectedShawl = useMemo(
    () => product.shawlOptions?.find((s) => s._id === activeShawlId) || null,
    [product.shawlOptions, activeShawlId]
  );
  const addonTotal = (selectedPant?.price || 0) + (selectedShawl?.price || 0);
  const unitPrice = currentBasePrice + addonTotal;
  const unitCompareAtPrice = compareBase ? compareBase + addonTotal : 0;

  const computeStock = useCallback(
    (variant, size, pantId, shawlId) =>
      getCombinedStock(variant, size, {
        pantOptions: product.pantOptions,
        pantOptionId: pantId,
        shawlOptions: product.shawlOptions,
        shawlOptionId: shawlId,
      }),
    [product.pantOptions, product.shawlOptions]
  );

  const stock = useMemo(
    () => computeStock(activeVariant, activeSize, activePantId, activeShawlId),
    [computeStock, activeVariant, activeSize, activePantId, activeShawlId]
  );
  const finiteStock = stock !== Infinity;
  const plusDisabled = !!activeSize && finiteStock && qty >= stock;
  const lowStockLeft = !!activeSize && finiteStock && stock > 0 && stock <= 5 ? stock : null;

  const prevImage = () => setActiveImage((i) => (i === 0 ? mediaList.length - 1 : i - 1));
  const nextImage = () => setActiveImage((i) => (i === mediaList.length - 1 ? 0 : i + 1));

  const touchStartX = useRef(null);
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchStartX.current == null || mediaList.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) dx < 0 ? nextImage() : prevImage();
  };

  function handleWish() {
    toggleWishlist(product._id);
    toast.success(wished ? 'Removed from wishlist' : 'Saved to wishlist');
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: product.name, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Product link copied!');
    }
  }

  function handleColorChange(v) {
    setActiveVariant(v);
    setActiveImage(0);
    setActiveSize(v?.sizes?.find((s) => (s.stock || 0) > 0)?.size || '');
    setQty(1);
  }

  function handleSleeveChange(sleeve) {
    setActiveSleeve(sleeve);
    setActiveImage(0);
  }

  function handleSizeChange(size) {
    setActiveSize(size);
    const s = computeStock(activeVariant, size, activePantId, activeShawlId);
    setQty((q) => (s > 0 && s !== Infinity ? Math.min(q, s) : 1));
  }

  function handlePantChange(id) {
    setActivePantId(id);
    const s = computeStock(activeVariant, activeSize, id, activeShawlId);
    if (s !== Infinity) setQty((q) => Math.min(q, Math.max(s, 1)));
  }

  function handleShawlChange(id) {
    setActiveShawlId(id);
    const s = computeStock(activeVariant, activeSize, activePantId, id);
    if (s !== Infinity) setQty((q) => Math.min(q, Math.max(s, 1)));
  }

  function buildCartPayload() {
    const rawImg = images[0] || activeVariant?.images?.[0] || product.variants?.[0]?.images?.[0] || '';
    const resolvedImg = typeof rawImg === 'string' ? rawImg : Array.isArray(rawImg) ? rawImg[0] : '';
    return {
      productId: product._id,
      variantId: activeVariant._id,
      comboId: null,
      name: product.name,
      image: resolvedImg,
      color: activeVariant.color,
      size: activeSize,
      sleeveType: activeSleeve,
      zipType: activeZip,
      pantOption: selectedPant
        ? { id: selectedPant._id, name: selectedPant.name, price: selectedPant.price, image: selectedPant.image, sku: selectedPant.sku }
        : null,
      shawlOption: selectedShawl
        ? { id: selectedShawl._id, name: selectedShawl.name, price: selectedShawl.price, image: selectedShawl.image, sku: selectedShawl.sku }
        : null,
      price: unitPrice,
      weight: product.weight || 0,
      qty,
      stock,
    };
  }

  function validateAndAdd() {
    if (!activeSize) {
      toast.error('Please select a size');
      return false;
    }
    if (product.sleeveOptions?.length && !activeSleeve) {
      toast.error('Please select a sleeve type');
      return false;
    }
    if (product.zipOptions?.length && !activeZip) {
      toast.error('Please select a zip type');
      return false;
    }
    if (stock <= 0) {
      toast.error('This combination is currently out of stock');
      return false;
    }
    if (qty > stock) {
      toast.error(`Only ${stock} left in stock`);
      setQty(stock);
      return false;
    }
    addItem(buildCartPayload());
    return true;
  }

  const displayRating = Number(product.rating) || 0;
  const displayReviewCount = Number(product.reviewCount) || reviews?.length || 0;
  const shortDesc = product.description
    ? product.description.length > 140
      ? `${product.description.slice(0, 140).trim()}…`
      : product.description
    : '';

  return (
    <div className="relative overflow-hidden bg-[#F5ECF5] paper-texture min-h-screen pt-4 sm:pt-5 pb-14">
      {/* Subtle top-right botanical sprig matching reference */}
      <BotanicalSprig flip className="absolute -top-2 -right-6 w-36 sm:w-48 opacity-75 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#76605F] mb-3 sm:mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#9A564E] transition-colors">Home</Link>
          <span className="text-[#B86F66]">&gt;</span>
          {product.category?.name ? (
            <>
              <Link href={`/category/${product.category.slug}`} className="hover:text-[#9A564E] transition-colors">
                {product.category.name}
              </Link>
              <span className="text-[#B86F66]">&gt;</span>
            </>
          ) : (
            <>
              <Link href="/products" className="hover:text-[#9A564E] transition-colors">Shop</Link>
              <span className="text-[#B86F66]">&gt;</span>
            </>
          )}
          <span className="text-[#3A2A24] font-medium truncate max-w-[200px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* Main Editorial Split Layout — Centered, snug balance between gallery & info, fits 100vh */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-10 xl:gap-14 lg:min-h-[calc(100vh-140px)]">
          {/* ── LEFT: Exact Reference Gallery hugging its natural width ── */}
          <div className="w-full lg:w-auto shrink-0 flex flex-col-reverse sm:flex-row items-center sm:items-stretch justify-center gap-4 sm:gap-5 lg:h-[calc(100vh-155px)] lg:min-h-[460px] lg:max-h-[680px]">
            {/* Left Vertical Thumbnail Strip matching full gallery height */}
            {mediaList.length > 0 && (
              <div className="flex sm:flex-col justify-start gap-3 overflow-x-auto sm:overflow-y-auto no-scrollbar shrink-0 py-1 sm:py-2 px-0.5 sm:w-[82px] lg:w-[92px]">
                {mediaList.map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    aria-label={`View image ${i + 1}`}
                    className={`relative w-[64px] h-[64px] sm:w-full sm:h-[108px] sm:flex-none rounded-[14px] overflow-hidden bg-[#EDE2EC] border transition-all shrink-0 ${
                      i === activeImage
                        ? 'border-[2px] border-[#9E786A] shadow-[0_6px_14px_rgba(70,41,35,0.14)]'
                        : 'border-[#E3C9BC] opacity-85 hover:opacity-100 hover:border-[#B99C8E]'
                    }`}
                  >
                    {item.type === 'video' ? (
                      <div className="w-full h-full bg-[#3A2A24] flex items-center justify-center text-[#F5ECF5] text-[10px] font-medium uppercase tracking-wider">
                        Video
                      </div>
                    ) : (
                      <Image
                        src={item.src}
                        alt={`${product.name} view ${i + 1}`}
                        fill
                        sizes="96px"
                        className="object-cover object-top"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Main Exact 3-Lobe Scalloped Arch Frame */}
            <div className="min-w-0 flex flex-col items-center justify-center">
              <div className="flex flex-col items-center lg:h-full">
              <div
                className="relative w-full max-w-[360px] sm:max-w-[400px] lg:max-w-none lg:h-[calc(100%-26px)] lg:w-auto aspect-[420/500] select-none"
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
              >
                <svg
                  viewBox="0 0 420 500"
                  className="w-full h-full drop-shadow-[0_14px_26px_rgba(70,41,35,0.10)]"
                  role="img"
                  aria-label={product.name}
                >
                  <defs>
                    <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
                      <path d={INNER_ARCH_PATH} />
                    </clipPath>
                  </defs>

                  {/* Outer ivory scalloped mat with crisp thin antique hairline outline */}
                  <path
                    d={OUTER_ARCH_PATH}
                    fill="#FCF9FC"
                    stroke="#A6887B"
                    strokeWidth="1.6"
                  />

                  {/* Photo background inside exact inner arch */}
                  <path d={INNER_ARCH_PATH} fill="#EDE2EC" />

                  {/* Product photograph clipped identically inside userSpaceOnUse viewBox */}
                  {activeMedia?.type !== 'video' && activeMedia?.src && (
                    <image
                      href={activeMedia.src}
                      x="0"
                      y="0"
                      width="420"
                      height="500"
                      preserveAspectRatio="xMidYMin slice"
                      clipPath={`url(#${clipId})`}
                      className="cursor-zoom-in"
                      onClick={() => setLightboxImg(activeMedia.src)}
                    />
                  )}

                  {/* Subtle inner mat hairline */}
                  <path
                    d={INNER_ARCH_PATH}
                    fill="none"
                    stroke="#E3D4D9"
                    strokeWidth="1.2"
                  />
                </svg>

                {/* Video player overlay (when active media is a video) */}
                {activeMedia?.type === 'video' && (
                  <div
                    className="absolute inset-0 overflow-hidden bg-[#3A2A24]"
                    style={{
                      WebkitMaskImage: `url("data:image/svg+xml,${encodeURIComponent(
                        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 420 500'><path d='${INNER_ARCH_PATH}' fill='black'/></svg>`
                      )}")`,
                      maskImage: `url("data:image/svg+xml,${encodeURIComponent(
                        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 420 500'><path d='${INNER_ARCH_PATH}' fill='black'/></svg>`
                      )}")`,
                      maskSize: '100% 100%',
                    }}
                  >
                    <video
                      src={activeMedia.src}
                      controls
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

                {/* Prev / Next crisp white circular arrows */}
                {mediaList.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevImage}
                      aria-label="Previous image"
                      className="absolute left-[8%] top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#FCF9FC] text-[#3A2A24] shadow-[0_6px_16px_rgba(70,41,35,0.18)] border border-[#EDE2E6] flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                    >
                      <ChevronLeft size={19} strokeWidth={1.9} />
                    </button>
                    <button
                      type="button"
                      onClick={nextImage}
                      aria-label="Next image"
                      className="absolute right-[8%] top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#FCF9FC] text-[#3A2A24] shadow-[0_6px_16px_rgba(70,41,35,0.18)] border border-[#EDE2E6] flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                    >
                      <ChevronRight size={19} strokeWidth={1.9} />
                    </button>
                  </>
                )}
              </div>

              {/* Dots Indicator */}
              {mediaList.length > 1 && (
                <div className="flex items-center justify-center gap-2 mt-2.5 h-4">
                  {mediaList.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      aria-label={`View image ${i + 1}`}
                      className={`h-2 w-2 rounded-full transition-all ${
                        i === activeImage ? 'bg-[#563D34] scale-110' : 'bg-[#D6BFB4] hover:bg-[#B99C8E]'
                      }`}
                    />
                  ))}
                </div>
              )}
              </div>
            </div>
          </div>

          {/* ── RIGHT: Airy Reference Product Details (snug beside gallery) ── */}
          <div className="w-full lg:w-[440px] xl:w-[480px] shrink-0 space-y-3 sm:space-y-3.5">
            {/* Title + Share */}
            <div className="flex items-start justify-between gap-3">
              <h1
                className="font-display font-semibold text-[#3A2A24] leading-[1.08] tracking-[-0.015em]"
                style={{ fontSize: 'clamp(1.7rem, 2.7vw, 2.35rem)' }}
              >
                {product.name}
              </h1>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="mt-1 w-8 h-8 rounded-full border border-[#E3D4D9] bg-[#FCF9FC] flex items-center justify-center text-[#76605F] hover:text-[#3A2A24] hover:border-[#B86F66] shrink-0 transition-colors"
              >
                <Share2 size={14} />
              </button>
            </div>

            {/* Rating Row */}
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      displayRating > 0 && i < Math.round(displayRating)
                        ? 'fill-[#C86F3B] text-[#C86F3B]'
                        : displayRating === 0
                        ? 'text-[#E3D4D9] fill-[#F5E7DF]'
                        : 'text-[#E3D4D9]'
                    }
                  />
                ))}
              </div>
              <span className="text-[#3A2A24]/80 text-xs font-medium">
                ({displayReviewCount} {displayReviewCount === 1 ? 'review' : 'reviews'})
              </span>
              {lowStockLeft && (
                <span className="ml-auto px-2.5 py-0.5 rounded-full bg-[#ECE0EC] text-[#9A564E] border border-[#D59E96] text-[10.5px] font-medium">
                  Only {lowStockLeft} left
                </span>
              )}
            </div>

            {/* Price Row */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-body font-bold text-[#3A2A24] text-2xl sm:text-[28px] leading-none tracking-tight">
                {showFrom && <span className="text-sm font-normal text-[#76605F] mr-1">From</span>}
                {formatINR(unitPrice)}
              </span>
              {unitCompareAtPrice > unitPrice && (
                <span className="text-base text-[#76605F]/80 line-through font-normal">
                  {formatINR(unitCompareAtPrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#EED8D5] text-[#3A2A24] text-[11px] font-semibold tracking-wide">
                  {discount}% OFF
                </span>
              )}
            </div>

            {/* Concise 2-line Description */}
            {shortDesc && (
              <p className="text-[13.5px] sm:text-sm text-[#675352] leading-relaxed line-clamp-2 max-w-md">
                {shortDesc}
              </p>
            )}

            {/* Variants / Size / Sleeves / Zip / Add-ons */}
            <div className="pt-0.5">
              <ColorSizeSelector
                variants={product.variants}
                activeVariant={activeVariant}
                onColorChange={handleColorChange}
                activeSize={activeSize}
                onSizeChange={handleSizeChange}
                categoryType={product.category?.type}
                hasSizeChart={showSizeChartButton}
                onViewSizeChart={() => setSizeChartOpen(true)}
                sleeveOptions={product.sleeveOptions}
                zipOptions={product.zipOptions}
                activeSleeve={activeSleeve}
                onSleeveChange={handleSleeveChange}
                activeZip={activeZip}
                onZipChange={setActiveZip}
                pantOptions={product.pantOptions}
                activePantId={activePantId}
                onPantChange={handlePantChange}
                shawlOptions={product.shawlOptions}
                activeShawlId={activeShawlId}
                onShawlChange={handleShawlChange}
                formatINR={formatINR}
              />
            </div>

            {/* Qty Pill Row */}
            <div className="flex items-center gap-3.5 pt-0.5">
              <span className="text-xs sm:text-sm font-semibold text-[#3A2A24]">Qty</span>
              <div className="inline-flex items-center justify-between w-[124px] h-[38px] rounded-full border border-[#E3D4D9] bg-[#FCF9FC] px-1.5 shadow-xs">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-base text-[#3A2A24] hover:bg-[#ECE0EC] transition-colors"
                >
                  −
                </button>
                <span className="text-xs sm:text-sm font-semibold text-[#3A2A24]">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => (stock > 0 && finiteStock ? Math.min(stock, q + 1) : q + 1))}
                  disabled={plusDisabled}
                  aria-label="Increase quantity"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-base text-[#3A2A24] hover:bg-[#ECE0EC] transition-colors disabled:opacity-30"
                >
                  +
                </button>
              </div>
            </div>

            {/* Primary CTA Row: Add to Cart + Buy Now (Wishlist heart removed) */}
            <div className="grid grid-cols-2 gap-3 pt-1 max-w-md">
              <button
                type="button"
                onClick={() => validateAndAdd()}
                disabled={sizeOutOfStock}
                className="btn-stitched w-full py-3 px-4 text-sm font-semibold"
              >
                <ShoppingBag size={16} strokeWidth={1.8} />
                <span>{sizeOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
              </button>
              <button
                type="button"
                onClick={() => { if (validateAndAdd()) router.push('/checkout'); }}
                disabled={sizeOutOfStock}
                className="btn-olive w-full py-3 px-4 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{sizeOutOfStock ? 'Sold Out' : 'Buy Now'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Full Product Description below the fold */}
        {product.description && (
          <div className="mt-14 pt-8 border-t border-dashed border-[#E3D4D9]">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2A24] mb-3">
              About This Piece
            </h2>
            <p className="text-sm sm:text-[15px] text-[#76605F] leading-relaxed whitespace-pre-wrap max-w-3xl">
              {product.description}
            </p>
          </div>
        )}

        {/* Related Products */}
        <RelatedProducts items={related} />

        {/* Customer Reviews */}
        <ProductReviewsSection product={product} initialReviews={reviews} />
      </div>

      {mounted && lightboxImg && <Lightbox src={lightboxImg} onClose={() => setLightboxImg(null)} />}
      {mounted && sizeChartOpen && showSizeChartButton && (
        <SizeChartModal
          sizeChart={normalizedSizeChart}
          category={product.category}
          productName={product.name}
          availableSizes={activeVariant?.sizes?.filter((s) => s.stock > 0).map((s) => s.size) || []}
          onClose={() => setSizeChartOpen(false)}
        />
      )}
    </div>
  );
}
