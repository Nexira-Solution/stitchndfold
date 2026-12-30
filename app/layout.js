import './globals.css';
import { unstable_cache } from 'next/cache';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from '@/components/CartContext';
import { WishlistProvider } from '@/components/WhishlistContext';
import { FlipCardProvider } from '@/components/FlipCardContext';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';

const SITE_NAME = 'Stitch & Fold';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.stitchndfold.com';
const DEFAULT_TITLE = 'Stitch & Fold | Thoughtfully Crafted Fashion Boutique';
const DEFAULT_DESCRIPTION =
  'Discover handcrafted fashion, carefully selected fabrics, embroidered kurtas, linen dresses and timeless boutique designs at Stitch & Fold, Chennai.';
const DEFAULT_OG_IMAGE = '/logo.png';

// Cached for 1 hour. Call revalidateTag('settings') after saving settings in admin.
const getSeoSettings = unstable_cache(
  async () => {
    if (!process.env.MONGODB_URI) return null;
    try {
      await dbConnect();
      const s = await Settings.findOne({ key: 'global' })
        .select('seoTitle seoDescription storeName')
        .lean();
      return s
        ? {
            seoTitle: s.seoTitle || null,
            seoDescription: s.seoDescription || null,
            storeName: s.storeName || SITE_NAME,
          }
        : null;
    } catch {
      return null;
    }
  },
  ['global-seo-settings'],
  { revalidate: 3600, tags: ['settings'] }
);

export async function generateMetadata() {
  const settings = await getSeoSettings();

  const title = settings?.seoTitle || DEFAULT_TITLE;
  const description = settings?.seoDescription || DEFAULT_DESCRIPTION;
  const brandName = settings?.storeName || SITE_NAME;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${brandName}` },
    description,
    applicationName: brandName,
    keywords: [
      'Handcrafted fashion',
      'Designer dresses',
      'Elegant ethnic wear',
      'Premium fabrics',
      'Boutique clothing',
      'Handcrafted attire',
      "Women's fashion",
      'Unique fashion designs',
      'Stitch & Fold',
      'Boutique Chennai',
    ],
    authors: [{ name: brandName, url: SITE_URL }],
    creator: brandName,
    publisher: brandName,
    category: 'fashion',
    icons: {
      icon: [
        { url: '/logo.png?v=sf2', type: 'image/png' },
        { url: '/favicon.ico?v=sf2', type: 'image/x-icon' },
      ],
      shortcut: ['/favicon.ico?v=sf2'],
      apple: [{ url: '/logo.png?v=sf2' }],
    },
    alternates: {
      canonical: '/',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: brandName,
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 800,
          height: 800,
          alt: `${brandName} - Thoughtfully Crafted Fashion Boutique`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    formatDetection: {
      telephone: true,
      email: true,
      address: true,
    },
    verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
      : undefined,
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F5ECF5',
};

// Structured data (JSON-LD) for Google search indexation
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      email: 'stitchndfold@gmail.com',
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+91-9791042354',
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: ['English', 'Tamil'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'ClothingStore',
      '@id': `${SITE_URL}/#store`,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/logo.png`,
      telephone: '+91-9791042354',
      email: 'stitchndfold@gmail.com',
      priceRange: '₹₹',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Pariha, 1B, 136/4, Jhansi Rani Street, Tellus Avenue Phase 1, Near APJ Abdul Kalam Park, Rajakilpakkam',
        addressLocality: 'Chennai',
        addressRegion: 'Tamil Nadu',
        postalCode: '600073',
        addressCountry: 'IN',
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="icon" href="/logo.png?v=sf2" type="image/png" />
        <link rel="shortcut icon" href="/favicon.ico?v=sf2" type="image/x-icon" />
        <link rel="apple-touch-icon" href="/logo.png?v=sf2" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,600&family=Outfit:wght@300;400;500;600;700&family=Parisienne&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased bg-[#F5ECF5] text-[#3A2A24] selection:bg-[#D59E96] selection:text-[#3A2A24]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />

        <CartProvider>
          <WishlistProvider>
            <FlipCardProvider>
              {children}
            </FlipCardProvider>
          </WishlistProvider>
        </CartProvider>

        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-body)',
              background: '#FCF9FC',
              color: '#3A2A24',
              border: '1px solid #E3D4D9',
              borderRadius: '9999px',
              fontSize: '13px',
              fontWeight: '500',
              padding: '10px 18px',
              boxShadow: '0 10px 28px rgba(70,41,35,0.12)',
            },
            success: {
              iconTheme: { primary: '#B86F66', secondary: '#FCF9FC' },
            },
            error: {
              iconTheme: { primary: '#9A564E', secondary: '#FCF9FC' },
            },
          }}
        />
      </body>
    </html>
  );
}
