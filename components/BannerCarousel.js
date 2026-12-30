'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Hero from '@/components/home/Hero';

export default function BannerCarousel({ banners = [] }) {
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0]));
  const count = banners?.length || 0;

  useEffect(() => {
    if (count < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(t);
  }, [count]);

  useEffect(() => {
    if (!count) return;
    setSeen((prev) => {
      const next = new Set(prev);
      next.add(index);
      next.add((index + 1) % count);
      return next;
    });
  }, [index, count]);

  if (!count) return <Hero />;

  return (
    <section className="w-full bg-[#F5ECF5] py-3 sm:py-5">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="relative w-full aspect-[16/9] lg:aspect-[16/7.2] overflow-hidden rounded-2xl sm:rounded-[28px] border border-[#E3D4D9] bg-[#ECE0EC] shadow-[0_14px_34px_-16px_rgba(70,41,35,0.22)]">
          {banners.map((b, i) => {
            const isActive = i === index;
            const isFirst = i === 0;
            const shouldLoad = isActive || seen.has(i);

            return (
              <Link
                key={b._id}
                href={b.link || '/products'}
                className={`absolute inset-0 block w-full h-full transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
                tabIndex={isActive ? 0 : -1}
                aria-hidden={!isActive}
              >
                {shouldLoad && (
                  <>
                    <img
                      src={b.image}
                      alt={b.title || 'Stitch & Fold Handcrafted Collection'}
                      loading={isFirst ? 'eager' : 'lazy'}
                      fetchPriority={isFirst ? 'high' : 'auto'}
                      decoding={isFirst ? 'sync' : 'async'}
                      className="block w-full h-full object-cover object-center"
                    />

                    {/* Subtle editorial gradient at bottom-left for crisp title legibility */}
                    {(b.title || b.subtitle) && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-tr from-[#2B1E1A]/75 via-[#3A2A24]/22 to-transparent pointer-events-none"
                      />
                    )}

                    {/* Dynamic Title & Eyebrow from Admin Panel */}
                    {(b.title || b.subtitle) && (
                      <div className="absolute bottom-5 sm:bottom-9 lg:bottom-12 left-4 sm:left-10 lg:left-14 z-20 max-w-[78%] sm:max-w-xl text-[#FCF9FC]">
                        <span className="block text-[9px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#F5DDD5] drop-shadow-sm mb-1 sm:mb-2">
                          {b.subtitle || 'Featured Collection'}
                        </span>
                        {b.title && (
                          <h2
                            className="font-display font-semibold text-white leading-[1.06] drop-shadow-[0_3px_14px_rgba(40,20,16,0.45)]"
                            style={{ fontSize: 'clamp(1.25rem, 3.8vw, 3.25rem)' }}
                          >
                            {b.title}
                          </h2>
                        )}
                      </div>
                    )}
                  </>
                )}
              </Link>
            );
          })}

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setIndex((i) => (i - 1 + count) % count);
                }}
                className="absolute left-2.5 sm:left-5 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-white/95 hover:bg-white text-[#3A2A24] shadow-[0_6px_18px_rgba(70,41,35,0.2)] transition-all hover:scale-105 active:scale-95 z-20"
                aria-label="Previous Banner"
              >
                <ChevronLeft size={18} strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setIndex((i) => (i + 1) % count);
                }}
                className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-white/95 hover:bg-white text-[#3A2A24] shadow-[0_6px_18px_rgba(70,41,35,0.2)] transition-all hover:scale-105 active:scale-95 z-20"
                aria-label="Next Banner"
              >
                <ChevronRight size={18} strokeWidth={1.9} />
              </button>

              {/* White pill indicator matching reference */}
              <div className="absolute bottom-2.5 sm:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-[#FCF9FC]/95 shadow-sm px-3 py-1.5 rounded-full">
                {banners.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setIndex(i);
                    }}
                    className="rounded-full transition-all duration-300"
                    style={{
                      height: '5px',
                      width: i === index ? '24px' : '8px',
                      background: i === index ? '#9A564E' : '#DDD0D6',
                    }}
                    aria-label={`Go to banner ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
