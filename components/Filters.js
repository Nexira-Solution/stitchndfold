'use client';

import { useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, RotateCcw, Sparkles, X } from 'lucide-react';
import CustomDropdown from './CustomDropdown';

export default function Filters({
  categories = [],
  currentCategory = 'all',
  currentArrival = 'all',
  currentSort = 'newest',
  sort,
  onSortChange,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key === 'sort' && value === 'newest') {
      params.delete('sort');
    }
    params.set('page', '1');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleReset = () => {
    setDrawerOpen(false);
    router.push(pathname);
  };

  // Single-sort mode for category pages
  if (categories.length === 0) {
    const activeSort = sort || currentSort;
    const handleSort = (v) => {
      if (typeof onSortChange === 'function') onSortChange(v);
      else updateParam('sort', v);
    };

    return (
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 py-3 px-4 mb-7 rounded-2xl bg-[#FCF9FC] border border-[#E3D4D9] shadow-soft relative z-20">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#3A2A24] font-semibold">
          <SlidersHorizontal size={14} className="text-[#7D8669]" />
          <span>Sort Collection</span>
        </div>
        <div className="w-full sm:w-56">
          <CustomDropdown
            options={[
              { value: 'newest', label: 'Sort: Newest' },
              { value: 'bestselling', label: 'Most Popular' },
              { value: 'priceLow', label: 'Price: Low to High' },
              { value: 'priceHigh', label: 'Price: High to Low' },
            ]}
            value={activeSort}
            onChange={handleSort}
          />
        </div>
      </div>
    );
  }

  const hasActiveFilters =
    currentCategory !== 'all' ||
    currentArrival !== 'all' ||
    (currentSort !== 'newest' && currentSort !== 'recommended');

  const activeCount = [
    currentCategory !== 'all',
    currentArrival !== 'all',
    currentSort !== 'newest' && currentSort !== 'recommended',
  ].filter(Boolean).length;

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    ...categories.map((c) => ({ value: c.slug, label: c.name })),
  ];

  const arrivalOptions = [
    { value: 'all', label: 'All Pieces' },
    { value: 'new', label: 'New Arrivals' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Sort: Newest' },
    { value: 'priceLow', label: 'Price: Low to High' },
    { value: 'priceHigh', label: 'Price: High to Low' },
  ];

  return (
    <div className="mb-8 relative z-20">
      {/* Compact Boutique Filter Toolbar matching reference */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-dashed border-[#E3D4D9]">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#7D8669] hover:bg-[#5F684D] text-[#FCF9FC] text-xs sm:text-sm font-medium shadow-soft transition-all active:scale-95"
          >
            <SlidersHorizontal size={14} />
            <span>Filter</span>
            {activeCount > 0 && (
              <span className="ml-0.5 w-4 h-4 rounded-full bg-[#FCF9FC] text-[#3A2A24] text-[10px] font-bold flex items-center justify-center">
                {activeCount}
              </span>
            )}
          </button>

          {/* Desktop quick category chips */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateParam('category', 'all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                currentCategory === 'all'
                  ? 'bg-[#ECE0EC] border-[#B86F66] text-[#3A2A24]'
                  : 'bg-[#FCF9FC] border-[#E3D4D9] text-[#76605F] hover:border-[#D59E96]'
              }`}
            >
              All
            </button>
            {categories.slice(0, 5).map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateParam('category', cat.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  currentCategory === cat.slug
                    ? 'bg-[#ECE0EC] border-[#B86F66] text-[#3A2A24]'
                    : 'bg-[#FCF9FC] border-[#E3D4D9] text-[#76605F] hover:border-[#D59E96]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Sort pill */}
        <div className="w-44 sm:w-52">
          <CustomDropdown
            options={sortOptions}
            value={currentSort}
            onChange={(val) => updateParam('sort', val)}
          />
        </div>
      </div>

      {/* Active filter pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {currentCategory !== 'all' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-[#FCF9FC] border border-[#E3D4D9] text-[#3A2A24]">
              <span>{categories.find((c) => c.slug === currentCategory)?.name || currentCategory}</span>
              <button type="button" onClick={() => updateParam('category', 'all')} className="hover:text-[#9A564E]" aria-label="Remove category filter">
                <X size={12} />
              </button>
            </span>
          )}
          {currentArrival === 'new' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-[#FCF9FC] border border-[#E3D4D9] text-[#3A2A24]">
              <Sparkles size={11} className="text-[#B58A63]" />
              <span>New Arrivals</span>
              <button type="button" onClick={() => updateParam('arrival', 'all')} className="hover:text-[#9A564E]" aria-label="Remove arrival filter">
                <X size={12} />
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs text-[#B86F66] hover:text-[#9A564E] font-medium ml-1"
          >
            <RotateCcw size={11} /> Clear all
          </button>
        </div>
      )}

      {/* Slide-in Filter Drawer (Mobile + Desktop full filters) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-[#3A2A24]/40 backdrop-blur-xs flex justify-end"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm h-full bg-[#F5ECF5] border-l border-[#E3D4D9] shadow-boutique flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-dashed border-[#E3D4D9]">
                <div>
                  <span className="font-script text-xl text-[#B86F66] block leading-none">Refine</span>
                  <h3 className="font-display font-bold text-2xl text-[#3A2A24]">Filter &amp; Sort</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-full hover:bg-[#ECE0EC] text-[#3A2A24]"
                  aria-label="Close filters"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <CustomDropdown
                    label="Category"
                    options={categoryOptions}
                    value={currentCategory}
                    onChange={(val) => {
                      updateParam('category', val);
                      setDrawerOpen(false);
                    }}
                  />
                </div>
                <div>
                  <CustomDropdown
                    label="Collection"
                    options={arrivalOptions}
                    value={currentArrival}
                    onChange={(val) => {
                      updateParam('arrival', val);
                      setDrawerOpen(false);
                    }}
                  />
                </div>
                <div>
                  <CustomDropdown
                    label="Sort By"
                    options={sortOptions}
                    value={currentSort}
                    onChange={(val) => {
                      updateParam('sort', val);
                      setDrawerOpen(false);
                    }}
                  />
                </div>
              </div>

              <div className="p-5 border-t border-dashed border-[#E3D4D9] flex items-center gap-3 bg-[#FCF9FC]">
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn-secondary flex-1 py-2.5 text-xs"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-stitched flex-1 py-2.5 text-xs"
                >
                  View Results
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
