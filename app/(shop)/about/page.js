import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Scissors, Leaf, HeartHandshake, Award } from 'lucide-react';
import { BotanicalSprig, LotusDivider, VintageSewingMachine } from '@/components/Decor';

export const metadata = {
  title: 'Our Story',
  description:
    'Learn about Stitch & Fold — a thoughtfully crafted fashion boutique in Chennai dedicated to beautiful fabrics, careful tailoring, and timeless designs.',
};

const PILLARS = [
  {
    Icon: Scissors,
    title: 'Thoughtful Tailoring',
    desc: 'Every silhouette is cut, finished, and checked with care for lasting comfort and graceful drape.',
  },
  {
    Icon: Leaf,
    title: 'Handpicked Fabrics',
    desc: 'We choose breathable cottons, soft linens, and delicate textiles suited to everyday wear and celebrations.',
  },
  {
    Icon: Award,
    title: 'Distinctive Designs',
    desc: 'Timeless embroidered accents and warm feminine palettes that stay cherished season after season.',
  },
  {
    Icon: HeartHandshake,
    title: 'Personal Care',
    desc: 'Real support from our Chennai boutique for sizing guidance, order tracking, and custom enquiries.',
  },
];

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden bg-[#F5ECF5] min-h-screen py-12 sm:py-20">
      <BotanicalSprig flip className="absolute top-2 -right-8 w-44 opacity-55" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="font-script text-3xl text-[#B86F66] leading-none mb-1">Our Story</p>
          <h1 className="font-display font-bold text-4xl sm:text-6xl text-[#3A2A24]">
            The Art Behind Every <span className="italic text-[#9A564E]">Stitch</span>
          </h1>
          <LotusDivider className="mt-4" />
        </div>

        {/* Split Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-16">
          <div className="lg:col-span-6">
            <div className="relative max-w-md mx-auto">
              <div className="relative aspect-[4/3.6] rounded-[36px_80px_36px_36px] overflow-hidden border-2 border-[#FCF9FC] shadow-boutique">
                <Image
                  src="/images/brand-story-atelier.jpg"
                  alt="Hand-embroidered floral linen, wooden thread spools and scissors at Stitch & Fold"
                  fill
                  sizes="(max-width: 1024px) 90vw, 440px"
                  className="object-cover"
                />
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute -inset-3 rounded-[42px_88px_42px_42px] border border-dashed border-[#B86F66]/40" />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-3">
              <div className="relative w-14 h-14 rounded-full overflow-hidden bg-white border border-[#E3D4D9]">
                <Image src="/logo.png" alt="Stitch & Fold logo" fill sizes="56px" className="object-contain p-0.5" />
              </div>
              <div className="text-left">
                <p className="font-display font-bold text-xl text-[#3A2A24] leading-none">Stitch &amp; Fold</p>
                <p className="text-xs tracking-[0.16em] uppercase text-[#76605F] mt-0.5">Thoughtfully Crafted</p>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#76605F] leading-relaxed">
              Founded in Rajakilpakkam, Chennai, <strong className="text-[#3A2A24]">Stitch &amp; Fold</strong> celebrates the quiet beauty of handcrafted fashion. We believe every garment should feel personal — from the softness of the fabric to the delicacy of each stitched detail.
            </p>
            <p className="text-sm sm:text-base text-[#76605F] leading-relaxed">
              Whether it is a breezy everyday kurta, an embroidered festive dress, or a thoughtfully finished accessory, every piece is curated and crafted to bring warmth and effortless grace to your wardrobe.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link href="/products" className="btn-stitched text-sm">
                <span>Explore Collection</span>
                <ArrowRight size={15} />
              </Link>
              <Link href="/contact" className="btn-olive text-sm">
                <span>Get in Touch</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {PILLARS.map(({ Icon, title, desc }) => (
            <div key={title} className="rounded-[24px] bg-[#FCF9FC] border border-[#E3D4D9] p-6 text-center shadow-soft">
              <span className="w-14 h-14 mx-auto rounded-full bg-[#ECE0EC] border border-dashed border-[#D59E96] flex items-center justify-center text-[#9A564E] mb-4">
                <Icon size={23} strokeWidth={1.4} />
              </span>
              <h2 className="font-display font-bold text-xl text-[#3A2A24] mb-2">{title}</h2>
              <p className="text-xs sm:text-sm text-[#76605F] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom Studio Note */}
        <div className="fabric-patch p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="relative z-10 max-w-lg text-center md:text-left">
            <h2 className="font-display font-bold text-3xl text-[#3A2A24]">Visit Our Studio in Chennai</h2>
            <p className="mt-2 text-sm text-[#76605F] leading-relaxed">
              Sumati &middot; Pariha, 1B, 136/4, Jhansi Rani Street, Tellus Avenue Phase 1, Near APJ Abdul Kalam Park, Rajakilpakkam, Chennai - 600073.
            </p>
            <p className="mt-2 text-xs text-[#3A2A24]">
              <a href="mailto:stitchndfold@gmail.com" className="hover:text-[#9A564E] underline decoration-dashed">stitchndfold@gmail.com</a>
              {' '}&middot;{' '}
              <a href="tel:+919791042354" className="hover:text-[#9A564E] underline decoration-dashed">+91 9791042354</a>
            </p>
          </div>
          <VintageSewingMachine className="relative z-10 w-52 shrink-0" />
        </div>
      </div>
    </div>
  );
}
