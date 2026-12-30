'use client';

import { memo, useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, ChevronDown, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatINR } from '@/lib/utils';
import { useWishlist } from '@/components/WhishlistContext';
import { useCart } from '@/components/CartContext';
import { useFlipCard } from '@/components/FlipCardContext';

/**
 * Exact symmetrical scalloped-arch card outer contour (viewBox 0 0 260 390):
 * - Rounded floral/ogee dome arch top with two soft side shoulders
 * - Straight sides flowing to a softly rounded rectangular base
 */
const OUTER_CARD_PATH =
  'M130,3 C162,3 178,18 192,34 C205,49 234,53 246,74 C256,92 257,108 257,124 L257,360 C257,376 244,387 228,387 L32,387 C16,387 3,376 3,360 L3,124 C3,108 4,92 14,74 C26,53 55,49 68,34 C82,18 98,3 130,3 Z';

/**
 * Matching inner scalloped-arch photo clip path (viewBox 0 0 260 286):
 * - Same symmetrical dome top, inset smoothly inside the ivory outer card border
 * - Crisp flat bottom edge where the product title & price panel begins
 */
const INNER_IMAGE_PATH =
  'M130,10 C159,10 174,24 187,39 C199,52 227,56 238,75 C247,91 248,106 248,121 L248,282 C248,284 246,286 244,286 L16,286 C14,286 12,284 12,282 L12,121 C12,106 13,91 22,75 C33,56 61,52 73,39 C86,24 101,10 130,10 Z';

function ProductCard({ product, priority = false }) {
  const router = useRouter();
  const { addItem } = useCart();
  const variants = product.variants?.length ? product.variants : [];

  const [vIdx, setVIdx] = useState(0);
  const [size, setSize] = useState('');

  const productId = String(product._id || product.id || product.slug);
  const safeId = productId.replace(/[^a-zA-Z0-9]/g, '') || 'card';
  const clipId = `sf-card-img-${safeId}`;

  const { activeFlippedProductId, toggleFlip, closeFlip } = useFlipCard();
  const isFlipped = activeFlippedProductId === productId;

  const activeVariant = variants[vIdx] || variants[0];
  const primaryImage = activeVariant?.images?.[0] || '/placeholder.png';
  const secondaryImage = activeVariant?.images?.[1] || null;
  const sizes = activeVariant?.sizes || [];

  const sizeEntry = sizes.find((s) => s.size === size);
  const unitPrice =
    Number(sizeEntry?.price) > 0 ? Number(sizeEntry.price) : product.basePrice || activeVariant?.price || 0;
  const price = size ? unitPrice : product.basePrice || activeVariant?.price || 0;
  const compareAt = activeVariant?.compareAtPrice || activeVariant?.originalPrice || 0;
  const hasOffer = compareAt > price;
  const discountPct = hasOffer ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const totalStock = useMemo(() => sizes.reduce((n, s) => n + (s.stock || 0), 0), [sizes]);
  const hasSizeData = sizes.length > 0;
  const outOfStock = hasSizeData && totalStock <= 0;

  const wishId = product.id ?? product._id ?? product.slug;
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(wishId);

  const handleWishlistClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleWishlist(wishId);
    },
    [toggleWishlist, wishId]
  );

  const productHref = `/product/${product.slug}`;

  function buildPayload(chosenSize) {
    const chosenEntry = sizes.find((s) => s.size === chosenSize);
    const rawImg = activeVariant?.images?.[0] || product.variants?.[0]?.images?.[0] || '';
    const resolvedImg = typeof rawImg === 'string' ? rawImg : Array.isArray(rawImg) ? rawImg[0] : '';
    return {
      productId: product._id,
      variantId: activeVariant?._id,
      comboId: null,
      name: product.name,
      image: resolvedImg,
      color: activeVariant?.color,
      size: chosenSize,
      sleeveType: '',
      zipType: '',
      pantOption: null,
      shawlOption: null,
      price: Number(chosenEntry?.price) > 0 ? Number(chosenEntry.price) : unitPrice,
      weight: product.weight || 0,
      qty: 1,
      stock: chosenEntry?.stock || 0,
    };
  }

  function quickAdd(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (outOfStock) {
      toast.error('Currently out of stock');
      return false;
    }
    if (product.needsOptions || !activeVariant?._id) {
      router.push(productHref);
      return false;
    }
    if (sizes.length > 0 && !size) {
      const firstAvail = sizes.find((s) => (s.stock || 0) > 0);
      if (sizes.length === 1 && firstAvail) {
        addItem(buildPayload(firstAvail.size));
        return true;
      }
      toast('Select your size on the product page', { icon: '✂️' });
      router.push(productHref);
      return false;
    }
    if (size && (sizeEntry?.stock || 0) <= 0) {
      toast.error('This size is out of stock');
      return false;
    }
    addItem(buildPayload(size));
    return true;
  }

  function handleBuyNow() {
    if (quickAdd()) router.push('/checkout');
  }

  const stop = (e) => e.stopPropagation();

  const handleFlipClick = (e) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && sizes.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      toggleFlip(productId);
    }
  };

  const handleCloseFlip = (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeFlip();
  };

  return (
    <article className="group/card relative select-none flip-card-wrapper">
      <div className={`flip-card-inner aspect-[260/390] ${isFlipped ? 'is-flipped' : ''}`}>
        {/* ══════════════ FRONT FACE — Exact Scalloped-Arch Boutique Card ══════════════ */}
        <div className="flip-card-front !overflow-visible transition-transform duration-400 ease-out group-hover/card:-translate-y-1.5">
          {/* SVG clipPath for the inner portrait image */}
          <svg className="w-0 h-0 absolute" aria-hidden="true">
            <defs>
              <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                <path
                  d={INNER_IMAGE_PATH}
                  transform="scale(0.00384615385 0.0034965035)"
                />
              </clipPath>
            </defs>
          </svg>

          {/* Outer Cream Scalloped-Arch Card Background + Soft Stitched Border */}
          <svg
            viewBox="0 0 260 390"
            className="absolute inset-0 w-full h-full drop-shadow-[0_12px_22px_rgba(70,41,35,0.12)] group-hover/card:drop-shadow-[0_18px_28px_rgba(151,78,80,0.2)] transition-all duration-400 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d={OUTER_CARD_PATH}
              fill="#FCF9FC"
              stroke="#DDD0D6"
              strokeWidth="2.4"
            />
            {/* Delicate dashed stitch line subtly hugging the bottom rim */}
            <path
              d="M28,383 L232,383"
              fill="none"
              stroke="#D9B7A8"
              strokeWidth="1.2"
              strokeDasharray="5 5"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>

          {/* Upper Image Window (~73% height) */}
          <div className="relative z-10 w-full h-[73.3%]">
            <Link
              href={productHref}
              prefetch={false}
              aria-label={product.name}
              className="block absolute inset-0 overflow-hidden"
              style={{ clipPath: `url(#${clipId})` }}
            >
              <div className="relative w-full h-full bg-[#EDE2EC]">
                <Image
                  src={primaryImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 25vw"
                  quality={75}
                  priority={priority}
                  className={`object-cover object-top transition-all duration-700 ease-out group-hover/card:scale-105 ${
                    secondaryImage ? 'group-hover/card:opacity-0' : ''
                  } ${outOfStock ? 'grayscale opacity-75' : ''}`}
                />
                {secondaryImage && (
                  <Image
                    src={secondaryImage}
                    alt={`${product.name} alternate view`}
                    fill
                    sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 25vw"
                    quality={75}
                    className="object-cover object-top opacity-0 transition-all duration-700 ease-out group-hover/card:opacity-100 group-hover/card:scale-105"
                  />
                )}
              </div>
            </Link>

            {/* Optional subtle discount / sold-out pill (left side bottom of image) */}
            {(outOfStock || discountPct > 0) && (
              <span
                className={`absolute left-4 bottom-3 z-20 px-2 py-0.5 rounded-full text-[9.5px] font-semibold tracking-wide pointer-events-none ${
                  outOfStock
                    ? 'bg-[#3A2A24]/85 text-[#F5ECF5]'
                    : 'bg-[#FCF9FC]/92 text-[#9A564E] border border-[#E3D4D9]'
                }`}
              >
                {outOfStock ? 'Sold Out' : `${discountPct}% OFF`}
              </span>
            )}

            {/* Top-Right Circular White Wishlist Heart (matching exact reference position) */}
            <button
              type="button"
              onClick={handleWishlistClick}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={wishlisted}
              className="absolute top-[14%] right-[7%] z-30 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-[#F5ECF5] border border-[#E3D4D9]/90 shadow-[0_4px_12px_rgba(70,41,35,0.14)] flex items-center justify-center transition-transform hover:scale-110 active:scale-90"
            >
              <Heart
                size={16}
                strokeWidth={1.85}
                className={wishlisted ? 'animate-pop-in text-[#B86F66]' : 'text-[#3A2A24]'}
                fill={wishlisted ? '#B86F66' : 'none'}
              />
            </button>

            {/* Bottom-Right Chocolate Circular Bag Button straddling image/footer seam */}
            {!outOfStock && (
              <button
                type="button"
                onClick={quickAdd}
                aria-label={`Add ${product.name} to cart`}
                className="absolute -bottom-4 right-[7%] z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#563D34] hover:bg-[#9A564E] text-white shadow-[0_6px_16px_rgba(70,41,35,0.28)] ring-2 ring-[#FCF9FC] flex items-center justify-center transition-all duration-250 hover:scale-105 active:scale-90"
              >
                <ShoppingBag size={16} strokeWidth={1.8} />
              </button>
            )}
          </div>

          {/* Lower Left-Aligned Info Panel (~26.7% height) */}
          <div className="relative z-10 h-[26.7%] px-4 sm:px-5 pt-3.5 sm:pt-4 pb-3 flex flex-col justify-center">
            <Link href={productHref} prefetch={false} className="block pr-8 group/title">
              <h3 className="font-body font-medium text-[#3A2A24] text-[13px] sm:text-[14.5px] leading-snug line-clamp-1 group-hover/title:text-[#9A564E] transition-colors">
                {product.name}
              </h3>
            </Link>

            <div className="mt-1 flex items-baseline gap-2 flex-wrap">
              <span className="font-body font-bold text-[#3A2A24] text-[15px] sm:text-[17px] leading-none tracking-tight">
                {formatINR(price)}
              </span>
              {hasOffer && (
                <span className="text-[11px] sm:text-xs text-[#76605F]/80 line-through">
                  {formatINR(compareAt)}
                </span>
              )}
            </div>

            {sizes.length > 0 && (
              <button
                type="button"
                onClick={handleFlipClick}
                className="lg:hidden mt-1.5 w-fit inline-flex items-center gap-1 text-[9.5px] font-medium text-[#9A564E] bg-[#ECE0EC] px-2 py-0.5 rounded-full border border-[#E3D4D9]"
              >
                <RotateCcw size={9} />
                <span>Quick size</span>
              </button>
            )}
          </div>
        </div>

        {/* ══════════════ BACK FACE (Mobile 3D Flip Quick-Select) ══════════════ */}
        <div
          className="flip-card-back border border-[#D59E96] shadow-boutique flex flex-col justify-between p-3 text-[#F5ECF5] bg-gradient-to-br from-[#3A2A24] via-[#59332B] to-[#9A564E]"
          onClick={handleCloseFlip}
        >
          <div className="flex items-center justify-between shrink-0" onClick={stop}>
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#DFD1BF] flex items-center gap-1 font-medium">
              <Sparkles size={10} /> Quick Select
            </span>
            <button
              type="button"
              onClick={handleCloseFlip}
              className="w-6 h-6 rounded-full bg-white/15 text-white flex items-center justify-center"
              aria-label="Flip back"
            >
              <ChevronDown size={14} />
            </button>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-evenly py-1 overflow-hidden" onClick={stop}>
            <div>
              <Link href={productHref} className="font-display font-bold text-sm leading-tight line-clamp-2 hover:text-[#DFD1BF]">
                {product.name}
              </Link>
              <Link href={productHref} className="inline-flex items-center gap-0.5 text-[10px] text-[#DFD1BF] mt-0.5">
                <span>View Details</span>
                <ArrowRight size={9} />
              </Link>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-bold text-[#DFD1BF] text-base">{formatINR(price)}</span>
              {hasOffer && <span className="text-[10px] text-white/60 line-through">{formatINR(compareAt)}</span>}
            </div>

            {variants.length > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {variants.map((v, i) => (
                  <button
                    key={v._id || i}
                    type="button"
                    onClick={() => {
                      setVIdx(i);
                      setSize('');
                    }}
                    title={v.color}
                    className={`w-4 h-4 rounded-full border ${i === vIdx ? 'border-white scale-110' : 'border-white/30'}`}
                    style={{ background: v.colorHex || '#D59E96' }}
                  />
                ))}
              </div>
            )}

            {sizes.length > 0 && (
              <div>
                <p className="text-[10px] text-white/80 mb-1">
                  Size: <strong className="text-[#DFD1BF]">{size || 'Pick'}</strong>
                </p>
                <div className="flex flex-wrap gap-1">
                  {sizes.slice(0, 6).map((s) => {
                    const gone = (s.stock || 0) <= 0;
                    const active = size === s.size;
                    return (
                      <button
                        key={s.size}
                        type="button"
                        disabled={gone}
                        onClick={() => setSize(s.size)}
                        className={`min-w-[28px] h-6 px-1.5 rounded-full text-[10px] font-medium border ${
                          active
                            ? 'bg-[#F5ECF5] text-[#3A2A24] border-[#F5ECF5]'
                            : gone
                            ? 'border-white/15 text-white/30 line-through'
                            : 'border-white/40 text-white'
                        }`}
                      >
                        {s.size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5 shrink-0" onClick={stop}>
            <button
              type="button"
              disabled={outOfStock}
              onClick={quickAdd}
              className="h-8 rounded-full border border-white/50 text-white text-[11px] font-medium flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <ShoppingBag size={11} /> Bag
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="h-8 rounded-full bg-[#B86F66] hover:bg-[#9A564E] text-white text-[11px] font-semibold disabled:opacity-40"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(ProductCard);
