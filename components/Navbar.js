'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Heart,
  MessageCircle,
} from 'lucide-react';
import { useCart } from './CartContext';
import { useWishlist } from './WhishlistContext';
import CouponMarquee from './CouponMarquee';

const STORE_NAME = 'Stitch & Fold';
const DEFAULT_WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919791042354';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'All Products' },
  { href: '/about', label: 'About' },
  { href: '/bulk-enquiry', label: 'Bulk Enquiry' },
  { href: '/orders', label: 'Track Order' },
];

export default function Navbar({
  categories = [],
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
  freeShippingAbove = null,
  coupons = [],
}) {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const { count } = useCart();
  const { wishlist } = useWishlist();
  const wishlistCount = wishlist?.length || 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [menuOpen]);

  function onSearch(e) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
    }
  }

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname?.startsWith(href));

  return (
    <>
      <CouponMarquee freeShippingAbove={freeShippingAbove} coupons={coupons} />

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#F5ECF5]/95 backdrop-blur-lg border-b border-[#E3D4D9] shadow-[0_6px_24px_-14px_rgba(70,41,35,0.2)]'
            : 'bg-[#F5ECF5]/90 backdrop-blur-sm border-b border-[#EDE2E6]/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px] sm:h-[84px]">
            {/* Left: Brand Logo */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link href="/" className="flex items-center gap-2.5 group shrink-0" aria-label={STORE_NAME}>
                <div className="relative w-12 h-12 sm:w-[60px] sm:h-[60px] rounded-full overflow-hidden bg-white border border-[#E3D4D9] shadow-[0_4px_14px_-6px_rgba(70,41,35,0.25)] transition-transform duration-300 group-hover:scale-105">
                  <Image
                    src="/logo.png"
                    alt="Stitch & Fold logo"
                    fill
                    sizes="60px"
                    className="object-contain p-0.5"
                    priority
                  />
                </div>
                <div className="hidden sm:flex flex-col leading-none">
                  <span className="font-display text-lg lg:text-xl font-semibold text-[#3A2A24] tracking-tight">
                    Stitch &amp; Fold
                  </span>
                  <span className="text-[10px] tracking-[0.18em] uppercase text-[#76605F] mt-0.5">
                    Thoughtfully Crafted
                  </span>
                </div>
              </Link>
            </div>

            {/* Center: Flat Desktop Navigation (no dropdowns) */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-2 text-[14.5px] font-medium text-[#3A2A24]"
              aria-label="Main Navigation"
            >
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`px-4 xl:px-5 py-2 rounded-full whitespace-nowrap transition-all duration-300 ${
                      active
                        ? 'stitched-pill-active'
                        : 'hover:bg-[#ECE0EC] hover:text-[#9A564E]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Search, Wishlist, Shopping Bag (Profile icon removed) */}
            <div className="flex items-center gap-0.5 sm:gap-1.5">
              <button
                onClick={() => setSearchOpen((v) => !v)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#3A2A24] hover:bg-[#ECE0EC] hover:text-[#9A564E] transition-colors"
                aria-label="Search Collection"
              >
                <Search size={19} strokeWidth={1.6} />
              </button>

              <Link
                href="/wishlist"
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#3A2A24] hover:bg-[#ECE0EC] hover:text-[#9A564E] transition-colors"
                aria-label="Wishlist"
              >
                <Heart size={19} strokeWidth={1.6} />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-semibold bg-[#B86F66] text-white flex items-center justify-center shadow-sm">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href="/cart"
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#3A2A24] hover:bg-[#ECE0EC] hover:text-[#9A564E] transition-colors"
                aria-label="Shopping Bag"
              >
                <ShoppingBag size={19} strokeWidth={1.6} />
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-semibold bg-[#B86F66] text-white flex items-center justify-center shadow-sm"
                  >
                    {count > 9 ? '9+' : count}
                  </motion.span>
                )}
              </Link>

              {/* Mobile Menu Button at far right end */}
              <button
                type="button"
                className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#ECE0EC] text-[#3A2A24] transition-colors"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Toggle Menu"
              >
                {menuOpen ? <X size={21} /> : <Menu size={21} />}
              </button>
            </div>
          </div>

          {/* Search Bar Reveal */}
          <AnimatePresence>
            {searchOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={onSearch}
                className="overflow-hidden border-t border-dashed border-[#E3D4D9]"
              >
                <div className="py-3 flex items-center gap-3">
                  <Search size={16} className="text-[#B86F66] shrink-0" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search handcrafted dresses, embroidered kurtas, linen outfits..."
                    className="bg-transparent outline-none w-full text-sm placeholder:text-[#76605F]/75 text-[#3A2A24]"
                  />
                  <button
                    type="submit"
                    className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-[#B86F66] text-white hover:bg-[#9A564E] transition-colors shrink-0"
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="p-1.5 text-[#76605F] hover:text-[#3A2A24]"
                    aria-label="Close search"
                  >
                    <X size={16} />
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile Slide-In Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-[60] bg-[#3A2A24]/40 backdrop-blur-xs flex justify-end"
            onClick={() => setMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[84%] max-w-xs h-full flex flex-col bg-[#F5ECF5] shadow-boutique border-l border-[#E3D4D9]"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-dashed border-[#E3D4D9] bg-[#FCF9FC]">
                <div className="flex items-center gap-2.5">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[#E3D4D9] bg-white">
                    <Image src="/logo.png" alt="Stitch & Fold logo" fill sizes="44px" className="object-contain p-0.5" />
                  </div>
                  <div>
                    <span className="font-display font-semibold text-base text-[#3A2A24] block leading-none">
                      Stitch &amp; Fold
                    </span>
                    <span className="text-[10px] tracking-[0.16em] uppercase text-[#B86F66]">
                      Thoughtfully Crafted
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-[#ECE0EC] text-[#3A2A24]"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-1 font-display text-lg font-medium text-[#3A2A24]">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`block py-3 border-b border-[#EDE2E6] transition-colors ${
                      isActive(link.href) ? 'text-[#B86F66] font-semibold' : 'hover:text-[#B86F66]'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/wishlist"
                  className="flex items-center justify-between py-3 border-b border-[#EDE2E6] hover:text-[#B86F66]"
                >
                  <span>Wishlist</span>
                  {wishlistCount > 0 && (
                    <span className="font-body text-[11px] bg-[#B86F66] text-white px-2 py-0.5 rounded-full">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/contact"
                  className="block py-3 border-b border-[#EDE2E6] hover:text-[#B86F66]"
                >
                  Contact
                </Link>
              </div>

              <div className="p-5 border-t border-dashed border-[#E3D4D9] bg-[#FCF9FC] space-y-2.5">
                <a
                  href={`https://wa.me/${String(whatsappNumber).replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-stitched w-full py-2.5 text-xs tracking-wide"
                >
                  <MessageCircle size={15} /> WhatsApp Care
                </a>
                <p className="text-center text-[11px] text-[#76605F]">
                  +91 9791042354 &middot; stitchndfold@gmail.com
                </p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
