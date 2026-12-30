'use client';

import { motion } from 'framer-motion';

/**
 * Hand-drawn olive botanical sprig used tastefully in section corners.
 */
export function BotanicalSprig({ className = '', flip = false }) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${flip ? '-scale-x-100' : ''} ${className}`}
    >
      <path
        d="M8 108 C42 82, 82 54, 152 22"
        stroke="#7D8669"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M42 84 C32 64, 42 46, 62 48 C56 66, 48 76, 42 84 Z"
        fill="#7D8669"
        fillOpacity="0.22"
        stroke="#7D8669"
        strokeWidth="1.1"
      />
      <path
        d="M68 68 C78 82, 98 86, 108 70 C90 66, 78 66, 68 68 Z"
        fill="#7D8669"
        fillOpacity="0.2"
        stroke="#7D8669"
        strokeWidth="1.1"
      />
      <path
        d="M94 52 C86 34, 98 18, 118 22 C110 38, 102 46, 94 52 Z"
        fill="#7D8669"
        fillOpacity="0.22"
        stroke="#7D8669"
        strokeWidth="1.1"
      />
      <path
        d="M122 36 C134 48, 152 46, 162 32 C146 30, 134 32, 122 36 Z"
        fill="#7D8669"
        fillOpacity="0.18"
        stroke="#7D8669"
        strokeWidth="1.1"
      />
      <circle cx="156" cy="20" r="3.2" fill="#D59E96" fillOpacity="0.75" />
      <circle cx="72" cy="40" r="2.6" fill="#D59E96" fillOpacity="0.65" />
    </svg>
  );
}

/**
 * Animated hand-drawn dashed stitch thread line with optional tiny heart loop.
 */
export function StitchPath({ className = '', variant = 'wave', draw = true }) {
  const path =
    variant === 'heart'
      ? 'M10 38 C55 10, 105 58, 160 28 C195 10, 225 46, 208 46 C192 46, 200 18, 228 24 C272 34, 320 12, 390 32'
      : variant === 'arc'
        ? 'M8 22 C90 4, 180 40, 280 18 C340 6, 390 22, 430 16'
        : 'M4 26 C68 6, 132 42, 200 22 C268 4, 332 36, 396 18';

  return (
    <svg
      viewBox="0 0 420 56"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <motion.path
        d={path}
        stroke="#B86F66"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="6 6"
        strokeOpacity="0.65"
        initial={draw ? { pathLength: 0, opacity: 0.3 } : false}
        whileInView={draw ? { pathLength: 1, opacity: 1 } : undefined}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

/**
 * Organic stitched section divider with center heart motif.
 */
export function LotusDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 sm:w-20 border-b border-dashed border-[#D59E96]" />
      <svg width="20" height="16" viewBox="0 0 24 20" fill="none" className="text-[#B86F66] shrink-0">
        <path
          d="M12 17.5 C12 17.5 3 12 3 6.2 C3 3.4 5.2 1.5 7.8 1.5 C9.6 1.5 11.2 2.5 12 4 C12.8 2.5 14.4 1.5 16.2 1.5 C18.8 1.5 21 3.4 21 6.2 C21 12 12 17.5 12 17.5 Z"
          fill="#D59E96"
          fillOpacity="0.4"
          stroke="#B86F66"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-px w-12 sm:w-20 border-b border-dashed border-[#D59E96]" />
    </div>
  );
}

/**
 * Vintage sewing machine line-art SVG illustration for "The Art Behind Every Stitch".
 */
export function VintageSewingMachine({ className = '' }) {
  return (
    <svg
      viewBox="0 0 260 175"
      fill="none"
      aria-hidden="true"
      className={`select-none ${className}`}
    >
      {/* Trailing thread */}
      <path d="M222 86 C248 92, 248 134, 212 138" stroke="#B86F66" strokeWidth="1.4" strokeDasharray="4 4" strokeLinecap="round" />
      {/* Base */}
      <rect x="28" y="132" width="196" height="18" rx="9" fill="#ECE0EC" stroke="#76605F" strokeWidth="1.6" />
      <line x1="42" y1="141" x2="210" y2="141" stroke="#B86F66" strokeWidth="1" strokeDasharray="5 5" opacity="0.7" />
      {/* Body arm */}
      <path
        d="M52 132 V56 C52 46 60 38 70 38 H186 C198 38 208 48 208 60 V132 H174 V74 C174 68 168 64 162 64 H92 C86 64 82 68 82 74 V104 H52"
        fill="#FCF9FC"
        stroke="#76605F"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Head detail & needle */}
      <rect x="52" y="100" width="30" height="8" rx="2" fill="#ECE0EC" stroke="#76605F" strokeWidth="1.2" />
      <line x1="67" y1="108" x2="67" y2="128" stroke="#3A2A24" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="56" y1="128" x2="78" y2="128" stroke="#76605F" strokeWidth="1.5" strokeLinecap="round" />
      {/* Spool pin */}
      <rect x="148" y="18" width="20" height="20" rx="3" fill="#D59E96" fillOpacity="0.45" stroke="#76605F" strokeWidth="1.3" />
      <line x1="158" y1="12" x2="158" y2="18" stroke="#76605F" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="148" y1="24" x2="168" y2="24" stroke="#B86F66" strokeWidth="1" />
      <line x1="148" y1="31" x2="168" y2="31" stroke="#B86F66" strokeWidth="1" />
      {/* Balance wheel */}
      <ellipse cx="218" cy="86" rx="14" ry="26" fill="#ECE0EC" stroke="#76605F" strokeWidth="1.6" />
      <ellipse cx="218" cy="86" rx="6" ry="12" stroke="#B58A63" strokeWidth="1.3" />
      {/* Subtle floral swirl on machine body */}
      <path d="M122 50 C130 44, 140 50, 134 56 C128 62, 118 56, 122 50 Z" fill="#D59E96" fillOpacity="0.45" />
      <circle cx="191" cy="96" r="7" fill="#E6E9DF" stroke="#7D8669" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Stitched fabric envelope illustration for the newsletter patch.
 */
export function StitchedEnvelope({ className = '' }) {
  return (
    <svg viewBox="0 0 130 98" fill="none" aria-hidden="true" className={`select-none ${className}`}>
      <rect x="8" y="16" width="106" height="72" rx="10" fill="#F9E3DA" stroke="#B86F66" strokeWidth="1.5" />
      <rect x="13" y="21" width="96" height="62" rx="7" stroke="#B86F66" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.7" />
      <path d="M10 20 L61 58 L112 20" stroke="#B86F66" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 24 L61 54 L107 24" stroke="#B86F66" strokeWidth="0.9" strokeDasharray="4 3" strokeOpacity="0.6" />
      {/* Wax seal heart */}
      <circle cx="61" cy="54" r="11" fill="#D59E96" fillOpacity="0.7" stroke="#B86F66" strokeWidth="1.1" />
      <path
        d="M61 59.5 C61 59.5 55.5 55.8 55.5 52.3 C55.5 50.6 56.9 49.4 58.4 49.4 C59.6 49.4 60.5 50.1 61 51 C61.5 50.1 62.4 49.4 63.6 49.4 C65.1 49.4 66.5 50.6 66.5 52.3 C66.5 55.8 61 59.5 61 59.5 Z"
        fill="#9A564E"
      />
      {/* Trailing thread */}
      <path d="M114 34 C132 42, 128 74, 108 82" stroke="#B86F66" strokeWidth="1.2" strokeDasharray="3 4" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

/**
 * Soft animated ambient glow orbs matching the Stitch & Fold logo palette
 * (lilac-pearl, copper-rose, sage-olive). GPU-accelerated transform/opacity only.
 */
export function AmbientGlow({ variant = 'rose', className = '' }) {
  const isOlive = variant === 'olive';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
    >
      <div
        className="ambient-glow-1 absolute -top-24 -left-16 h-[300px] w-[300px] sm:h-[420px] sm:w-[420px] rounded-full blur-3xl"
        style={{
          background: isOlive
            ? 'radial-gradient(circle, rgba(125,134,105,0.22) 0%, rgba(236,224,236,0.12) 55%, transparent 75%)'
            : 'radial-gradient(circle, rgba(213,158,150,0.28) 0%, rgba(236,224,236,0.18) 55%, transparent 75%)',
        }}
      />
      <div
        className="ambient-glow-2 absolute -bottom-24 -right-12 h-[280px] w-[280px] sm:h-[390px] sm:w-[390px] rounded-full blur-3xl"
        style={{
          background: isOlive
            ? 'radial-gradient(circle, rgba(184,111,102,0.2) 0%, rgba(245,236,245,0.1) 55%, transparent 75%)'
            : 'radial-gradient(circle, rgba(125,134,105,0.18) 0%, rgba(227,212,217,0.16) 55%, transparent 75%)',
        }}
      />
    </div>
  );
}

/**
 * Seamless continuously flowing silk wave divider with delicate stitched thread line.
 * Renders at 200% width translating -50% for an unbroken infinite glide.
 */
export function AnimatedWaveDivider({ topColor = '#F5ECF5', bottomColor = '#FCF9FC', flip = false, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative w-full h-10 sm:h-14 overflow-hidden leading-none ${flip ? '-scale-y-100' : ''} ${className}`}
      style={{ background: topColor }}
    >
      <svg
        viewBox="0 0 2880 80"
        preserveAspectRatio="none"
        className="wave-track-slow absolute inset-y-0 left-0 h-full"
      >
        <path
          d="M0,40 C180,10 360,70 540,40 C720,10 900,70 1080,40 C1260,10 1440,70 1620,40 C1800,10 1980,70 2160,40 C2340,10 2520,70 2700,40 C2790,25 2835,32 2880,40 L2880,80 L0,80 Z"
          fill="#B86F66"
          fillOpacity="0.10"
        />
      </svg>

      <svg
        viewBox="0 0 2880 80"
        preserveAspectRatio="none"
        className="wave-track-fast absolute inset-y-0 left-0 h-full"
        style={{ animationDuration: '22s' }}
      >
        <path
          d="M0,48 C180,22 360,72 540,48 C720,22 900,72 1080,48 C1260,22 1440,72 1620,48 C1800,22 1980,72 2160,48 C2340,22 2520,72 2700,48 C2790,34 2835,40 2880,48 L2880,80 L0,80 Z"
          fill="#7D8669"
          fillOpacity="0.09"
        />
      </svg>

      <svg
        viewBox="0 0 2880 80"
        preserveAspectRatio="none"
        className="wave-track-fast absolute inset-y-0 left-0 h-full"
      >
        <path
          d="M0,52 C180,30 360,74 540,52 C720,30 900,74 1080,52 C1260,30 1440,74 1620,52 C1800,30 1980,74 2160,52 C2340,30 2520,74 2700,52 C2790,40 2835,46 2880,52 L2880,80 L0,80 Z"
          fill={bottomColor}
        />
        <path
          d="M0,52 C180,30 360,74 540,52 C720,30 900,74 1080,52 C1260,30 1440,74 1620,52 C1800,30 1980,74 2160,52 C2340,30 2520,74 2700,52 C2790,40 2835,46 2880,52"
          fill="none"
          stroke="#B86F66"
          strokeOpacity="0.34"
          strokeWidth="1.5"
          strokeDasharray="7 8"
        />
      </svg>
    </div>
  );
}

/**
 * Compatibility organic curved section wave separator.
 */
export function SilkWaves({ color = '#F5ECF5', className = '' }) {
  return (
    <svg
      viewBox="0 0 1440 72"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none block w-full h-10 sm:h-14 ${className}`}
    >
      <path
        d="M0,42 C240,8 480,72 720,40 C960,8 1200,66 1440,34 L1440,72 L0,72 Z"
        fill={color}
      />
      <path
        d="M0,42 C240,8 480,72 720,40 C960,8 1200,66 1440,34"
        fill="none"
        stroke="#B86F66"
        strokeOpacity="0.3"
        strokeWidth="1.5"
        strokeDasharray="6 7"
      />
    </svg>
  );
}

/**
 * Compatibility alias for botanical corners used by older components.
 */
export function BlossomBranch({ className = '', flip = false }) {
  return <BotanicalSprig className={`absolute top-2 ${flip ? 'right-0' : 'left-0'} ${className}`} flip={flip} />;
}

/**
 * Very soft drifting rose petals for subtle boutique ambiance.
 */
export function FallingPetals({ count = 5 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="petal"
          style={{
            left: `${10 + ((i * 19) % 82)}%`,
            animationDelay: `${i * 2.4}s`,
            animationDuration: `${14 + (i % 4) * 3}s`,
            opacity: 0.45,
          }}
        />
      ))}
    </div>
  );
}
