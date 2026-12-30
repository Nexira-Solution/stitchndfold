'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { BotanicalSprig, StitchPath } from '@/components/Decor';

const FALLBACK_ART = [
  { test: /fabric|material|cotton|linen|silk|saree/i, src: '/images/categories/fabrics.jpg' },
  { test: /dress|outfit|kurti|kurta|anarkali|churidar|salwar|gown/i, src: '/images/categories/dresses.jpg' },
  { test: /embroider|craft|stitch|hand/i, src: '/images/categories/embroidery.jpg' },
  { test: /bag|accessor|tote|purse|pouch/i, src: '/images/categories/bags.jpg' },
  { test: /decor|home|cushion|pillow|nighty|lounge/i, src: '/images/categories/decor.jpg' },
];
const ART_CYCLE = FALLBACK_ART.map((a) => a.src);

const DEFAULT_CATEGORIES = [
  { _id: 'cat-fabrics', name: 'Fabrics & Materials', slug: 'fabrics-materials', fallbackSrc: '/images/categories/fabrics.jpg' },
  { _id: 'cat-dresses', name: 'Dresses & Outfits', slug: 'dresses-outfits', fallbackSrc: '/images/categories/dresses.jpg' },
  { _id: 'cat-embroidery', name: 'Embroidery Crafts', slug: 'embroidery-crafts', fallbackSrc: '/images/categories/embroidery.jpg' },
  { _id: 'cat-bags', name: 'Bags & Accessories', slug: 'bags-accessories', fallbackSrc: '/images/categories/bags.jpg' },
  { _id: 'cat-decor', name: 'Home Decor', slug: 'home-decor', fallbackSrc: '/images/categories/decor.jpg' },
];

export default function CategoryShowcase({ categories = [] }) {
  const list = useMemo(() => {
    const hasDb = Array.isArray(categories) && categories.length > 0;
    const base = hasDb ? categories.slice(0, 12) : DEFAULT_CATEGORIES;
    return base.map((c, i) => {
      const matched = FALLBACK_ART.find((a) => a.test.test(`${c.name} ${c.slug}`));
      const src = c.image || c.fallbackSrc || matched?.src || ART_CYCLE[i % ART_CYCLE.length];
      return {
        id: String(c._id || c.slug || i),
        name: c.name,
        href: hasDb ? `/category/${c.slug}` : '/products',
        image: src,
        remote: /^https?:/i.test(src),
      };
    });
  }, [categories]);

  // Triplicate for seamless infinite right-to-left scrolling
  const loopList = useMemo(() => {
    if (!list.length) return [];
    return [...list, ...list, ...list].map((item, idx) => ({
      ...item,
      uniqueKey: `${item.id}-${idx}`,
    }));
  }, [list]);

  const railRef = useRef(null);
  const trackRef = useRef(null);
  const setWidthRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isInteractingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const hasMovedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track || !list.length) return 0;
    const single = track.scrollWidth / 3;
    setWidthRef.current = single;
    return single;
  }, [list.length]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !list.length) return;
    const timer = setTimeout(() => {
      const single = measure();
      if (single > 0) rail.scrollLeft = single;
    }, 60);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', measure);
    };
  }, [list.length, measure]);

  // Seamless right-to-left continuous auto-scroll (pauses on hover or manual drag/touch)
  useEffect(() => {
    if (reducedMotion || list.length < 2) return;

    let rafId;
    let lastTime = null;
    const speed = 38; // px/sec smoothly moving right -> left

    const step = (time) => {
      if (lastTime == null) lastTime = time;
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      const rail = railRef.current;
      const single = setWidthRef.current;

      if (rail && single > 0 && !isHoveredRef.current && !isInteractingRef.current) {
        rail.scrollLeft += speed * dt;
        if (rail.scrollLeft >= single * 2) {
          rail.scrollLeft -= single;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, list.length]);

  const scheduleResume = useCallback(() => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      isInteractingRef.current = false;
    }, 2200);
  }, []);

  // Keep manual scroll infinitely wrapped
  const handleScroll = useCallback(() => {
    const rail = railRef.current;
    const single = setWidthRef.current;
    if (!rail || single <= 0) return;
    if (rail.scrollLeft >= single * 2) {
      rail.scrollLeft -= single;
    } else if (rail.scrollLeft < single * 0.25) {
      rail.scrollLeft += single;
    }
  }, []);

  // Mouse drag handlers
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    const rail = railRef.current;
    if (!rail) return;
    isDraggingRef.current = true;
    isInteractingRef.current = true;
    hasMovedRef.current = false;
    dragStartXRef.current = e.pageX;
    dragStartScrollRef.current = rail.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current) return;
    const rail = railRef.current;
    if (!rail) return;
    const dx = e.pageX - dragStartXRef.current;
    if (Math.abs(dx) > 5) hasMovedRef.current = true;
    rail.scrollLeft = dragStartScrollRef.current - dx;
  };

  const handleMouseUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setTimeout(() => {
      hasMovedRef.current = false;
    }, 120);
    scheduleResume();
  };

  const handleTouchStart = () => {
    isInteractingRef.current = true;
    hasMovedRef.current = false;
  };

  const handleTouchMove = () => {
    hasMovedRef.current = true;
  };

  const handleTouchEnd = () => {
    setTimeout(() => {
      hasMovedRef.current = false;
    }, 120);
    scheduleResume();
  };

  const handleClick = (e) => {
    if (hasMovedRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <section
      className="relative overflow-hidden py-10 sm:py-16 bg-[#F5ECF5]"
      aria-labelledby="browse-categories-heading"
    >
      <BotanicalSprig className="hidden md:block absolute top-12 -left-8 w-36 opacity-50" />
      <BotanicalSprig flip className="hidden md:block absolute -top-2 -right-6 w-40 opacity-50" />

      {/* Section Header */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-7 sm:mb-10">
        <p className="font-script text-2xl sm:text-[28px] text-[#B86F66] leading-none mb-0.5">
          Browse Our
        </p>
        <h2
          id="browse-categories-heading"
          className="font-display font-semibold text-3xl sm:text-5xl text-[#3A2A24] tracking-tight"
        >
          Categories
        </h2>
        <StitchPath variant="heart" className="w-56 sm:w-72 h-8 mx-auto mt-1 opacity-75" />
      </div>

      {/* Single-Row Auto-Scrolling Category Rail (All Uniform Shapes) */}
      <div
        ref={railRef}
        onScroll={handleScroll}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
          handleMouseUp();
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative z-10 no-scrollbar overflow-x-auto select-none cursor-grab active:cursor-grabbing py-2"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div
          ref={trackRef}
          className="flex flex-nowrap items-stretch gap-4 sm:gap-6 w-max px-4 sm:px-8"
        >
          {loopList.map((c) => (
            <Link
              key={c.uniqueKey}
              href={c.href}
              onClick={handleClick}
              draggable={false}
              className="group shrink-0 w-[138px] sm:w-[178px] lg:w-[205px] flex flex-col items-center text-center focus:outline-none"
            >
              {/* Uniform Rounded Arch Card Shape for ALL categories */}
              <div className="relative w-full aspect-square rounded-[26px] overflow-hidden bg-[#ECE0EC] border-2 border-[#FCF9FC] shadow-[0_12px_26px_-16px_rgba(70,41,35,0.28)] ring-1 ring-[#E3D4D9] transition-all duration-400 group-hover:-translate-y-1.5 group-hover:ring-[#B86F66]">
                {c.remote ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    draggable={false}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                  />
                ) : (
                  <Image
                    src={c.image}
                    alt={c.name}
                    fill
                    draggable={false}
                    sizes="(max-width: 640px) 138px, (max-width: 1024px) 178px, 205px"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                  />
                )}
              </div>

              {/* Label Pill */}
              <div className="mt-2.5 px-3 py-1 rounded-full bg-[#FCF9FC] border border-[#E3D4D9] shadow-soft inline-flex items-center gap-1 max-w-full transition-colors group-hover:border-[#B86F66] group-hover:bg-[#ECE0EC]">
                <span className="font-display font-semibold text-xs sm:text-[14px] text-[#3A2A24] truncate leading-tight">
                  {c.name}
                </span>
                <ArrowUpRight
                  size={13}
                  className="text-[#B86F66] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
