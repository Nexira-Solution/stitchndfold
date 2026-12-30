'use client';

import ProductCard from '@/components/ProductCard';

/**
 * Responsive product grid for "Our Handpicked Creations":
 * - Mobile: 2 products per row (grid-cols-2)
 * - Tablet: 3 products per row (sm:grid-cols-3)
 * - Desktop: 4 products per row (lg:grid-cols-4)
 */
export default function FeaturedCarousel({ products = [] }) {
  if (!products.length) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
      {products.map((p, i) => (
        <ProductCard key={p._id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
