'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { BotanicalSprig, StitchPath } from '@/components/Decor';

/**
 * Stitch & Fold signature hero section matching the editorial boutique blueprint.
 * Shown when no admin banners exist.
 */
export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden paper-texture bg-gradient-to-br from-[#F5ECF5] via-[#ECE0EC]/75 to-[#FCF9FC]"
    >
      {/* Subtle botanical framing */}
      <BotanicalSprig flip className="absolute top-3 -right-6 w-40 sm:w-56 lg:w-64 opacity-75 z-10" />
      <BotanicalSprig className="hidden lg:block absolute bottom-8 -left-10 w-44 opacity-40 z-0" />

      {/* Soft blush halo behind the hero mannequin */}
      <div
        className="pointer-events-none absolute right-[-6%] top-[8%] h-[420px] w-[420px] sm:h-[540px] sm:w-[540px] rounded-full bg-gradient-to-br from-[#EADCEB]/80 via-[#ECE0EC]/60 to-transparent blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-10 sm:pt-14 lg:pt-16 pb-16 sm:pb-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6 text-center lg:text-left order-2 lg:order-1 relative">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="font-script text-[28px] sm:text-[34px] text-[#B86F66] leading-tight mb-1"
            >
              Handcrafted Attire
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-bold text-[#3A2A24] leading-[0.98] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(3.1rem, 6.2vw, 5.2rem)' }}
            >
              Stitch <span className="italic font-semibold text-[#9A564E]">&amp;</span> Fold
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 sm:mt-4 font-display font-medium text-[#3A2A24] leading-snug"
              style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.95rem)' }}
            >
              Where Fabric Becomes <span className="italic text-[#76605F]">Your Story</span>
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 text-sm sm:text-[15.5px] text-[#76605F] max-w-md mx-auto lg:mx-0 leading-relaxed"
            >
              Discover thoughtfully crafted fashion, beautiful fabrics and timeless designs made with care.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <Link
                href="/products"
                className="btn-stitched group text-sm sm:text-[15px] px-8 py-3.5"
              >
                <span>Explore Collection</span>
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/about"
                className="text-sm font-medium text-[#3A2A24] hover:text-[#9A564E] underline underline-offset-4 decoration-dashed decoration-[#D59E96] transition-colors"
              >
                Our Craft Story
              </Link>
            </motion.div>

            {/* Decorative animated stitch line leading toward the garment */}
            <div className="hidden lg:block mt-6 -mr-16 relative z-20">
              <StitchPath variant="heart" className="w-[340px] h-12" />
            </div>
          </div>

          {/* Right Editorial Mannequin Frame */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[470px]"
            >
              {/* Outer dashed stitching arc accent */}
              <div
                className="pointer-events-none absolute -inset-3 sm:-inset-4 rounded-t-[999px] rounded-b-[48px] border border-dashed border-[#B86F66]/40"
                aria-hidden="true"
              />

              {/* Main organic arched photo container */}
              <div className="relative aspect-[3/3.65] overflow-hidden rounded-t-[999px] rounded-b-[40px] bg-[#ECE0EC] border-2 border-[#FCF9FC] shadow-[0_28px_60px_-24px_rgba(70,41,35,0.3)]">
                <motion.div
                  style={{ y: imgY, scale: imgScale }}
                  className="relative w-full h-full"
                >
                  <Image
                    src="/images/hero-mannequin.jpg"
                    alt="Handcrafted ivory embroidered Indian dress on a dressmaker mannequin with dusty rose dupatta"
                    fill
                    priority
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 60vw, 470px"
                    className="object-cover object-top"
                  />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Organic curved bottom divider */}
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block w-full h-8 sm:h-11 -mb-px"
      >
        <path
          d="M0,26 C320,4 620,44 960,20 C1200,4 1340,28 1440,18 L1440,48 L0,48 Z"
          fill="#FCF9FC"
        />
        <path
          d="M0,26 C320,4 620,44 960,20 C1200,4 1340,28 1440,18"
          fill="none"
          stroke="#E3D4D9"
          strokeWidth="1.2"
        />
      </svg>
    </section>
  );
}
