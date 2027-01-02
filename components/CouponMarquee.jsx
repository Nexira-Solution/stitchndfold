'use client';

import { Sparkles } from 'lucide-react';

const BG = '#3A2A24';
const TEXT = '#F5ECF5';

/**
 * Slim top announcement bar above the Navbar displaying live active coupons
 * (and optional free-shipping threshold) from MongoDB, scrolling smoothly
 * LEFT -> RIGHT. Data is loaded in the Server Component layout so zero
 * unauthenticated API errors occur.
 */
export default function CouponMarquee({ freeShippingAbove = null, coupons = [] }) {
  const freeShippingItem =
    freeShippingAbove != null && Number(freeShippingAbove) > 0
      ? { _kind: 'freeshipping', minOrderValue: Number(freeShippingAbove) }
      : null;

  const activeCoupons = (Array.isArray(coupons) ? coupons : []).filter((c) => c?.code && c?.value > 0);
  const baseItems = freeShippingItem ? [...activeCoupons, freeShippingItem] : activeCoupons;
  if (!baseItems.length) return null;

  // Build enough repeats per half-track so the seamless 50% LTR loop never leaves a gap
  const oneHalf =
    baseItems.length === 1
      ? [baseItems[0], baseItems[0], baseItems[0], baseItems[0]]
      : baseItems.length === 2
      ? [...baseItems, ...baseItems]
      : baseItems;
  const trackItems = [...oneHalf, ...oneHalf];

  return (
    <div
      className="relative overflow-hidden py-1.5 border-b border-dashed border-[#B58A63]/40"
      style={{ background: BG }}
    >
      <div
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 z-10"
        style={{ background: `linear-gradient(to right, ${BG}, transparent)` }}
      />
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 z-10"
        style={{ background: `linear-gradient(to left, ${BG}, transparent)` }}
      />

      <div className="flex animate-marquee-ltr whitespace-nowrap w-max select-none hover:[animation-play-state:paused]">
        {trackItems.map((c, i) => {
          const isPercent = c.type === 'percent' || c.discountType === 'percentage';
          const value = c.value ?? c.discountValue;
          return (
            <span
              key={`${c.code || 'fs'}-${i}`}
              className="inline-flex items-center gap-2 mx-6 text-[11px] sm:text-xs tracking-[0.08em] uppercase font-light"
              style={{ color: TEXT }}
            >
              <Sparkles size={11} className="text-[#DFD1BF] shrink-0" />
              {c._kind === 'freeshipping' ? (
                <span>
                  Complimentary Shipping on Orders Above{' '}
                  <strong className="font-semibold text-[#DFD1BF]">₹{c.minOrderValue}</strong>
                </span>
              ) : (
                <span>
                  Use Code{' '}
                  <span className="font-semibold text-white tracking-widest px-2 py-0.5 rounded-full bg-[#B86F66]/55 border border-dashed border-[#DFD1BF]/60">
                    {c.code}
                  </span>{' '}
                  for{' '}
                  <strong className="font-semibold text-[#DFD1BF]">
                    {isPercent ? `${value}% OFF` : `₹${value} OFF`}
                  </strong>
                  {c.minOrderValue > 0 && ` (Min ₹${c.minOrderValue})`}
                </span>
              )}
              <span className="mx-3 text-[#D59E96]/50">&bull;</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
