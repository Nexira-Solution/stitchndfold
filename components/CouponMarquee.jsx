'use client';

import { Sparkles } from 'lucide-react';

const BG = '#3A2A24';
const TEXT = '#F5ECF5';

/**
 * Boutique announcement marquee.
 * Receives public display settings (like freeShippingAbove) from the Server Component
 * layout so unauthenticated visitors never trigger admin-only /api/coupons (401)
 * or redundant client /api/admin/settings requests.
 */
export default function CouponMarquee({ freeShippingAbove = null, coupons = [] }) {
  const freeShippingItem =
    freeShippingAbove != null && Number(freeShippingAbove) > 0
      ? { type: 'freeshipping', minOrderValue: freeShippingAbove }
      : null;

  const allItems = freeShippingItem ? [...coupons, freeShippingItem] : coupons;
  if (!allItems.length) return null;

  const items = [...allItems, ...allItems, ...allItems];

  return (
    <div
      className="relative overflow-hidden py-2 border-b border-dashed border-[#B58A63]/35"
      style={{ background: BG }}
    >
      <div
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 z-10"
        style={{ background: `linear-gradient(to right, ${BG}, transparent)` }}
      />
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 z-10"
        style={{ background: `linear-gradient(to left, ${BG}, transparent)` }}
      />

      <div className="flex animate-marquee whitespace-nowrap w-max select-none">
        {items.map((c, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 mx-6 text-[11px] sm:text-xs tracking-[0.08em] uppercase font-light"
            style={{ color: TEXT }}
          >
            <Sparkles size={11} className="text-[#DFD1BF]" />
            {c.type === 'freeshipping' ? (
              <span>
                Complimentary Shipping on Orders Above{' '}
                <strong className="font-semibold text-[#DFD1BF]">₹{c.minOrderValue}</strong>
              </span>
            ) : (
              <span>
                Use Code{' '}
                <span className="font-semibold text-white tracking-widest px-1.5 py-0.5 rounded-full bg-[#B86F66]/40 border border-dashed border-[#DFD1BF]/50">
                  {c.code}
                </span>{' '}
                for{' '}
                <strong className="font-semibold text-[#DFD1BF]">
                  {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                </strong>
                {c.minOrderValue > 0 && ` (Min ₹${c.minOrderValue})`}
              </span>
            )}
            <span className="mx-4 text-[#D59E96]/50">&bull;</span>
          </span>
        ))}
      </div>
    </div>
  );
}
