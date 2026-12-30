export const dynamic = 'force-dynamic';

import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import Filters from '@/components/Filters';
import { BotanicalSprig } from '@/components/Decor';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { toCardProduct, CARD_SELECT } from '@/lib/cardProduct';
import { ArrowLeft, ArrowRight, PackageOpen } from 'lucide-react';

const PAGE_SIZE = 24;
const MAX_PAGE = 100;

const SORT_MAP = {
  newest: { createdAt: -1 },
  priceLow: { basePrice: 1 },
  priceHigh: { basePrice: -1 },
  popular: { soldCount: -1 },
  rating: { rating: -1 },
};

export const metadata = {
  title: 'All Products',
  description:
    'Browse handcrafted dresses, embroidered kurtas, linen outfits and boutique essentials from Stitch & Fold, Chennai.',
};

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams;

  const category = sp?.category || 'all';
  const arrival = sp?.arrival || 'all';
  const sort = SORT_MAP[sp?.sort] ? sp.sort : 'newest';
  const page = Math.min(Math.max(parseInt(sp?.page, 10) || 1, 1), MAX_PAGE);

  let plainCategories = [];
  let cards = [];
  let total = 0;

  if (process.env.MONGODB_URI) try {
    await dbConnect();

    const categories = await Category.find({ isActive: true })
      .select('name slug _id')
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    plainCategories = JSON.parse(JSON.stringify(categories || []));

    const query = {
      isActive: true,
      gender: { $nin: ['Men', 'Kids', 'men', 'kids'] },
    };
    const andConditions = [];

    if (category && category !== 'all') {
      const selectedCat = plainCategories.find(
        (c) => c.slug === category || String(c._id) === category
      );
      if (selectedCat) query.category = selectedCat._id;
    }

    if (arrival === 'new') {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      andConditions.push({
        $or: [
          { createdAt: { $gte: thirtyDaysAgo } },
          { createdAt: { $gte: ninetyDaysAgo } },
          { isFeatured: true },
          { isTopSeller: true },
          { isBestSeller: true },
        ],
      });
    }

    if (andConditions.length > 0) query.$and = andConditions;

    const sortStage = { ...SORT_MAP[sort], _id: -1 };
    const [products, count] = await Promise.all([
      Product.find(query)
        .select(CARD_SELECT)
        .sort(sortStage)
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Product.countDocuments(query),
    ]);

    cards = JSON.parse(JSON.stringify(products || [])).map(toCardProduct);
    total = count;
  } catch (err) {
    console.error('ProductsPage DB error:', err?.message || err);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const pageHref = (n) => {
    const p = new URLSearchParams();
    if (category && category !== 'all') p.set('category', category);
    if (arrival && arrival !== 'all') p.set('arrival', arrival);
    if (sort && sort !== 'newest') p.set('sort', sort);
    if (n > 1) p.set('page', String(n));
    const qs = p.toString();
    return qs ? `/products?${qs}` : '/products';
  };

  return (
    <div className="relative overflow-hidden bg-[#F5ECF5] min-h-screen py-8 sm:py-14">
      <BotanicalSprig flip className="hidden sm:block absolute top-2 -right-8 w-44 opacity-55" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#76605F] mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#9A564E] transition-colors">Home</Link>
          <span>&gt;</span>
          <Link href="/products" className="hover:text-[#9A564E] transition-colors">Shop</Link>
          <span>&gt;</span>
          <span className="text-[#3A2A24] font-medium">All Products</span>
        </nav>

        {/* Heading + Dynamic Count */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#3A2A24] tracking-tight leading-none">
              All Products
            </h1>
            <p className="text-xs sm:text-sm text-[#76605F] mt-1.5">
              ({total} {total === 1 ? 'Item' : 'Items'}) &middot; Thoughtfully crafted boutique pieces
            </p>
          </div>
        </div>

        {/* Filter & Sort Toolbar */}
        <Filters
          categories={plainCategories}
          currentCategory={category}
          currentArrival={arrival}
          currentSort={sort}
          total={total}
        />

        {/* Grid / Empty State */}
        {cards.length === 0 ? (
          <div className="py-16 sm:py-20 text-center bg-[#FCF9FC] rounded-[28px] border border-dashed border-[#D59E96] p-8 max-w-lg mx-auto shadow-soft">
            <PackageOpen size={36} className="mx-auto text-[#B86F66]/80 mb-3" strokeWidth={1.4} />
            <h2 className="font-display text-2xl font-bold text-[#3A2A24]">No products found</h2>
            <p className="text-sm text-[#76605F] mt-1.5 leading-relaxed">
              Try adjusting your filters, or browse all collections once your catalogue is loaded.
            </p>
            <Link href="/products" className="btn-stitched mt-6 text-xs">
              Clear All Filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
            {cards.map((p, i) => (
              <ProductCard key={p._id} product={p} priority={page === 1 && i < 4} variant="scallop" />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-14 flex items-center justify-center gap-3 text-xs font-medium" aria-label="Pagination">
            {page > 1 ? (
              <Link
                href={pageHref(page - 1)}
                prefetch={false}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FCF9FC] border border-[#E3D4D9] text-[#3A2A24] hover:border-[#B86F66] hover:text-[#9A564E] transition-colors shadow-soft"
              >
                <ArrowLeft size={13} />
                <span>Previous</span>
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#ECE0EC]/60 text-[#76605F]/45 cursor-not-allowed">
                <ArrowLeft size={13} />
                <span>Previous</span>
              </span>
            )}

            <span className="text-xs text-[#76605F] px-3">
              Page <strong className="text-[#3A2A24]">{page}</strong> of {totalPages}
            </span>

            {page < totalPages ? (
              <Link
                href={pageHref(page + 1)}
                prefetch={false}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FCF9FC] border border-[#E3D4D9] text-[#3A2A24] hover:border-[#B86F66] hover:text-[#9A564E] transition-colors shadow-soft"
              >
                <span>Next</span>
                <ArrowRight size={13} />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#ECE0EC]/60 text-[#76605F]/45 cursor-not-allowed">
                <span>Next</span>
                <ArrowRight size={13} />
              </span>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
