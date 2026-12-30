import { cache } from 'react';
import { notFound } from 'next/navigation';
import { getProductPageData } from '@/lib/products';
import { toCardProduct } from '@/lib/cardProduct';
import ProductClient from './ProductClient';

export const revalidate = 600;

const getData = cache(getProductPageData);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const data = await getData(slug);
    if (!data?.product) return {};
    const firstImage = data.product.variants?.[0]?.images?.[0] || '/logo.png';
    const price = data.product.basePrice || data.product.variants?.[0]?.price || 0;

    return {
      title: data.product.name,
      description:
        data.product.description?.slice(0, 160) ||
        `Explore ${data.product.name} at Stitch & Fold — thoughtfully crafted boutique fashion delivered across India.`,
      openGraph: {
        title: `${data.product.name} | Stitch & Fold`,
        description: data.product.description?.slice(0, 160),
        images: [firstImage],
      },
      other: {
        'product:price:amount': String(price),
        'product:price:currency': 'INR',
      },
    };
  } catch {
    return { title: 'Product' };
  }
}

export default async function Page({ params }) {
  const { slug } = await params;
  let data = null;
  try {
    data = await getData(slug);
  } catch (err) {
    console.error('Error loading product page:', err?.message || err);
  }
  if (!data?.product) notFound();

  const trimmed = { ...data, related: (data.related || []).map(toCardProduct) };

  const firstVariant = data.product.variants?.[0];
  const price = data.product.basePrice || firstVariant?.price || 0;
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: data.product.name,
    image: firstVariant?.images || ['/logo.png'],
    description: data.product.description || 'Thoughtfully crafted boutique design by Stitch & Fold.',
    brand: { '@type': 'Brand', name: 'Stitch & Fold' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price,
      availability:
        firstVariant?.sizes?.some((s) => (s.stock || 0) > 0) || firstVariant?.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: 'Stitch & Fold' },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema).replace(/</g, '\\u003c'),
        }}
      />
      <ProductClient data={trimmed} />
    </>
  );
}
