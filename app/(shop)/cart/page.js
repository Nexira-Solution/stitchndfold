'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart, cartKey } from '@/components/CartContext';
import { useCartQuote } from '@/lib/useCartQuote';
import { formatINR } from '@/lib/utils';
import CartRecommendations from '@/components/CartRecommendations';
import { BotanicalSprig } from '@/components/Decor';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, Truck } from 'lucide-react';

function getCartItemImage(item) {
  if (typeof item.image === 'string' && item.image.trim()) return item.image.trim();
  if (Array.isArray(item.image) && item.image[0]) return item.image[0];
  if (Array.isArray(item.images) && item.images[0]) return item.images[0];
  if (item.variant?.images?.[0]) return item.variant.images[0];
  return '/placeholder.png';
}

export default function CartPage() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const { quote, loading: syncing } = useCartQuote();

  const totalCount = items.reduce((sum, it) => sum + it.qty, 0);
  const displaySubtotal = quote?.subtotal ?? subtotal;
  const wholesaleDiscount = quote?.wholesaleDiscount || 0;
  const estimatedTotal = Math.max(0, displaySubtotal - wholesaleDiscount);

  if (items.length === 0) {
    return (
      <div className="relative overflow-hidden bg-[#F5ECF5] paper-texture min-h-[70vh] py-16 px-4">
        <BotanicalSprig flip className="absolute -top-2 -right-8 w-40 opacity-55" />
        <div className="relative z-10 flex items-center justify-center">
          <div className="max-w-md w-full bg-[#FCF9FC] rounded-[28px] border border-dashed border-[#D59E96] p-8 sm:p-10 text-center shadow-soft">
            <div className="w-16 h-16 rounded-full bg-[#ECE0EC] border border-[#E3D4D9] flex items-center justify-center mx-auto mb-5 text-[#B86F66]">
              <ShoppingBag size={28} strokeWidth={1.5} />
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#3A2A24] mb-2">
              Your Bag is Empty
            </h1>
            <p className="text-sm text-[#76605F] mb-8 leading-relaxed">
              Discover handcrafted dresses, embroidered kurtas, and thoughtfully curated boutique pieces.
            </p>
            <Link href="/products" className="btn-stitched w-full py-3.5 text-sm">
              <span>Explore Collections</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
        <CartRecommendations />
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-[#F5ECF5] paper-texture min-h-screen py-10 sm:py-14">
      <BotanicalSprig flip className="hidden sm:block absolute -top-2 -right-8 w-44 opacity-55" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 border-b border-dashed border-[#E3D4D9] pb-5 flex items-end justify-between gap-4">
          <div>
            <p className="font-script text-2xl text-[#B86F66] leading-none mb-1">
              Shopping Summary
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3A2A24] leading-tight">
              Your Shopping Bag
            </h1>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#FCF9FC] border border-[#E3D4D9] text-xs font-medium text-[#76605F] shrink-0">
            <strong className="text-[#3A2A24]">{totalCount}</strong> {totalCount === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {/* 2-Column Layout: Left = Cart Products, Right = Sticky Order Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ── LEFT COLUMN: Cart Products ── */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            <div className="bg-[#FCF9FC] rounded-[26px] border border-[#E3D4D9] shadow-card overflow-hidden divide-y divide-dashed divide-[#E3D4D9]">
              {items.map((item) => {
                const key = cartKey(item);
                const details = [
                  item.color && `Color: ${item.color}`,
                  !item.packDetails && item.size && `Size: ${item.size}`,
                  item.sleeveType,
                  item.zipType,
                  item.pantOption?.name && `Pant: ${item.pantOption.name}`,
                  item.shawlOption?.name && `Shawl: ${item.shawlOption.name}`,
                ]
                  .filter(Boolean)
                  .join(' · ');

                const itemImage = getCartItemImage(item);

                return (
                  <div key={key} className="p-4 sm:p-6 flex gap-4 sm:gap-5 items-start">
                    {/* Thumbnail */}
                    <div className="relative shrink-0 w-20 h-28 sm:w-24 sm:h-32 rounded-2xl overflow-hidden bg-[#ECE0EC] border border-[#E3D4D9]">
                      <Image
                        src={itemImage}
                        alt={item.name || 'Product'}
                        fill
                        sizes="(max-width: 640px) 80px, 96px"
                        className="object-cover object-top"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg sm:text-xl font-semibold text-[#3A2A24] leading-snug">
                          {item.name}
                        </h3>
                        <span className="font-body font-bold text-sm sm:text-base text-[#3A2A24] shrink-0">
                          {formatINR(item.price * item.qty)}
                        </span>
                      </div>

                      {details && (
                        <p className="text-xs sm:text-[13px] text-[#76605F] mt-1 leading-relaxed">
                          {details}
                        </p>
                      )}

                      {item.isCombo && item.pieces > 1 && (
                        <span className="inline-block text-[10px] text-[#9A564E] font-medium bg-[#ECE0EC] border border-[#E3D4D9] px-2.5 py-0.5 rounded-full mt-2">
                          {item.pieces} pieces set
                        </span>
                      )}

                      <p className="text-xs text-[#76605F] mt-1.5">
                        {formatINR(item.price)} each
                      </p>

                      {/* Quantity Pill & Remove */}
                      <div className="flex items-center flex-wrap gap-4 mt-3.5">
                        <div className="inline-flex items-center rounded-full border border-[#E3D4D9] bg-[#F5ECF5] p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQty(key, item.qty - 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium text-[#3A2A24] hover:bg-[#ECE0EC] transition-colors"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-[#3A2A24]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(key, item.qty + 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium text-[#3A2A24] hover:bg-[#ECE0EC] transition-colors"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(key)}
                          className="text-xs text-[#76605F] hover:text-[#9A564E] inline-flex items-center gap-1.5 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Wholesale Tier Banner */}
            {quote?.nextWholesaleTier && quote?.piecesNeededForNextTier > 0 && (
              <div className="p-4 rounded-2xl bg-[#ECE0EC] border border-dashed border-[#D59E96] text-xs sm:text-[13px] text-[#3A2A24]">
                Wholesale Offer: Add{' '}
                <strong className="text-[#9A564E]">
                  {quote.piecesNeededForNextTier} more piece{quote.piecesNeededForNextTier > 1 ? 's' : ''}
                </strong>{' '}
                to unlock <strong className="text-[#9A564E]">{quote.nextWholesaleTier.description}</strong>!
              </div>
            )}

            <div className="pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#76605F] hover:text-[#9A564E] underline underline-offset-4 decoration-dashed decoration-[#D59E96] transition-colors"
              >
                &larr; Continue Shopping
              </Link>
            </div>
          </div>

          {/* ── RIGHT COLUMN: Sticky Order Summary ── */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
            <div className="bg-[#FCF9FC] rounded-[26px] border border-[#E3D4D9] shadow-boutique p-6 sm:p-7">
              <h2 className="font-display text-2xl font-semibold text-[#3A2A24] pb-4 border-b border-dashed border-[#E3D4D9]">
                Order Summary
              </h2>

              <div className="space-y-3 py-5 border-b border-dashed border-[#E3D4D9] text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#76605F]">
                    Subtotal {syncing && <span className="text-[11px] italic">(syncing…)</span>}
                  </span>
                  <span className="font-semibold text-[#3A2A24]">
                    {formatINR(displaySubtotal)}
                  </span>
                </div>

                {wholesaleDiscount > 0 && (
                  <div className="flex items-center justify-between text-[#9A564E]">
                    <div className="flex flex-col">
                      <span className="font-medium">Wholesale Discount</span>
                      {quote?.wholesaleTier?.description && (
                        <span className="text-[11px] text-[#76605F]">
                          {quote.wholesaleTier.description}
                        </span>
                      )}
                    </div>
                    <span className="font-semibold">−{formatINR(wholesaleDiscount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-[#76605F]">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <div className="flex items-center justify-between py-5">
                <span className="font-semibold text-sm uppercase tracking-wider text-[#3A2A24]">
                  Estimated Total
                </span>
                <span className="font-display text-3xl font-bold text-[#3A2A24]">
                  {formatINR(estimatedTotal)}
                </span>
              </div>

              <p className="text-[11.5px] text-[#76605F] leading-relaxed mb-5">
                Taxes included. Delivery charges and coupon discounts are applied at checkout.
              </p>

              <Link
                href="/checkout"
                className="btn-stitched w-full py-3.5 text-sm font-semibold"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={15} />
              </Link>

              <div className="mt-5 pt-4 border-t border-dashed border-[#E3D4D9] flex items-center justify-center gap-5 text-[11px] text-[#76605F]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[#7D8669]" />
                  Secure Payment
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck size={14} className="text-[#B86F66]" />
                  Tracked Delivery
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <CartRecommendations />
    </div>
  );
}
