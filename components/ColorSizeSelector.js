'use client';

import { Ruler } from 'lucide-react';

// Stitch & Fold Design Tokens
const INK = '#3A2A24';
const INK_SOFT = '#76605F';
const ACCENT = '#B86F66';
const LINE = '#E3D4D9';
const PAPER = '#FCF9FC';
const WASH = '#ECE0EC';
const DISABLED = '#C8B8B0';

function AddonSelector({ label, options, activeId, onChange, formatINR }) {
  if (!options?.length) return null;
  const active = options.find((o) => o._id === activeId);

  return (
    <div>
      <p className="text-xs uppercase tracking-wider mb-2 font-medium" style={{ color: INK_SOFT }}>
        {label}
      </p>
      <div className="flex gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => onChange('')}
          className="h-9 px-3.5 rounded-full text-xs font-medium transition-colors"
          style={{
            border: `1px solid ${!activeId ? ACCENT : LINE}`,
            background: !activeId ? ACCENT : PAPER,
            color: !activeId ? '#FFFFFF' : INK,
          }}
        >
          None
        </button>

        {options.map((opt) => {
          const outOfStock = (opt.stock ?? 0) <= 0;
          const isActive = activeId === opt._id;
          return (
            <button
              key={opt._id}
              type="button"
              disabled={outOfStock}
              onClick={() => onChange(opt._id)}
              className="flex items-center gap-2 h-9 pl-1.5 pr-3.5 rounded-full text-xs font-medium transition-colors"
              style={{
                border: `1px solid ${outOfStock ? LINE : isActive ? ACCENT : LINE}`,
                background: isActive ? ACCENT : PAPER,
                color: outOfStock ? DISABLED : isActive ? '#FFFFFF' : INK,
                textDecoration: outOfStock ? 'line-through' : 'none',
                cursor: outOfStock ? 'not-allowed' : 'pointer',
              }}
            >
              {opt.image && (
                <span className="w-6 h-6 rounded-full overflow-hidden shrink-0" style={{ background: WASH }}>
                  <img src={opt.image} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </span>
              )}
              {opt.name}
              {opt.price > 0 && <span style={{ opacity: 0.85 }}>+{formatINR(opt.price)}</span>}
            </button>
          );
        })}
      </div>

      {active && active.stock > 0 && active.stock <= 5 && (
        <p className="mt-2 text-xs font-medium" style={{ color: '#9A564E' }}>
          Only {active.stock} left in stock
        </p>
      )}
    </div>
  );
}

export default function ColorSizeSelector({
  variants,
  activeVariant,
  onColorChange,
  activeSize,
  onSizeChange,
  categoryType,
  hasSizeChart: hasSizeChartProp,
  onViewSizeChart,
  sleeveOptions,
  activeSleeve,
  onSleeveChange,
  zipOptions,
  activeZip,
  onZipChange,
  pantOptions,
  activePantId,
  onPantChange,
  shawlOptions,
  activeShawlId,
  onShawlChange,
  formatINR,
}) {
  const isJewellery = categoryType === 'jewellery';
  const variantPrice = Number(activeVariant?.price) || 0;
  const priceOfSize = (s) => (Number(s?.price) > 0 ? Number(s.price) : variantPrice);
  const showSizePrices = !!activeVariant?.sizes?.some((s) => priceOfSize(s) !== variantPrice);

  const hasColors = variants?.some((v) => v.color && v.color.trim());
  const hasSizeChart = Boolean(hasSizeChartProp);
  const hasSleeveOptions = Array.isArray(sleeveOptions) && sleeveOptions.length > 0;
  const hasZipOptions = Array.isArray(zipOptions) && zipOptions.length > 0;

  return (
    <div className="space-y-3">
      {/* Color selector */}
      {hasColors && (
        <div>
          <p className="text-[11px] uppercase tracking-wider mb-1.5 font-medium" style={{ color: INK_SOFT }}>
            {isJewellery ? 'Material / Color' : 'Color'}{' '}
            <span className="font-semibold text-[#3A2A24] normal-case">({activeVariant?.color})</span>
          </p>

          <div className="flex gap-2 flex-wrap">
            {variants.map((v) => {
              const isActive = activeVariant?._id === v._id;
              return (
                <button
                  key={v._id}
                  type="button"
                  onClick={() => onColorChange(v)}
                  title={v.color}
                  aria-label={v.color}
                  aria-pressed={isActive}
                  className="relative w-7 h-7 rounded-full transition-all border border-[#3A2A24]/20"
                  style={{
                    backgroundColor: v.colorHex || '#D59E96',
                    boxShadow: isActive ? '0 0 0 2px #FCF9FC, 0 0 0 3.5px #B86F66' : 'none',
                    transform: isActive ? 'scale(1.06)' : 'scale(1)',
                  }}
                >
                  {isActive && (
                    <span className="absolute inset-0 flex items-center justify-center text-white text-[10px] font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Size selector (exact rounded-square dusty-rose active chips from reference) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs sm:text-sm font-semibold text-[#3A2A24]">
            {isJewellery ? 'Ring / Bangle Size' : 'Size'}
          </p>
          {hasSizeChart && (
            <button
              type="button"
              onClick={onViewSizeChart}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9A564E] hover:text-[#3A2A24] transition-colors py-0.5 px-2.5 rounded-full border border-[#E3D4D9] bg-[#ECE0EC]/60 hover:border-[#B86F66]"
            >
              <Ruler size={12} className="text-[#7D8669]" />
              <span>Size Guide</span>
            </button>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          {activeVariant?.sizes?.map((s) => {
            const outOfStock = s.stock <= 0;
            const active = activeSize === s.size;
            return (
              <button
                key={s.size}
                type="button"
                disabled={outOfStock}
                onClick={() => onSizeChange(s.size)}
                className={`${showSizePrices ? 'min-w-[64px] h-[44px] px-3 flex flex-col items-center justify-center leading-tight' : 'min-w-[44px] h-[38px] px-3'} rounded-[12px] text-xs font-semibold uppercase tracking-wide transition-all`}
                style={{
                  border: `1.5px solid ${outOfStock ? LINE : active ? '#B86F66' : '#E3D4D9'}`,
                  background: active ? '#B86F66' : '#FCF9FC',
                  color: outOfStock ? DISABLED : active ? '#FFFFFF' : '#3A2A24',
                  textDecoration: outOfStock ? 'line-through' : 'none',
                  cursor: outOfStock ? 'not-allowed' : 'pointer',
                  boxShadow: active ? '0 8px 18px -8px rgba(151,78,80,0.55)' : '0 2px 6px -4px rgba(70,41,35,0.1)',
                }}
              >
                <span>{s.size}</span>
                {showSizePrices && (
                  <span className={`text-[10px] font-normal ${active ? 'text-white/85' : 'text-[#76605F]'}`}>
                    {formatINR(priceOfSize(s))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sleeve Options */}
      {hasSleeveOptions && (
        <div>
          <p className="text-xs uppercase tracking-wider mb-2 font-medium" style={{ color: INK_SOFT }}>
            Sleeve Type
          </p>
          <div className="flex gap-2 flex-wrap">
            {sleeveOptions.map((opt) => {
              const active = activeSleeve === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onSleeveChange(opt)}
                  className="h-9 px-4 rounded-full text-xs font-medium transition-colors"
                  style={{
                    border: `1px solid ${active ? ACCENT : LINE}`,
                    background: active ? ACCENT : PAPER,
                    color: active ? '#FFFFFF' : INK,
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Zip Options */}
      {hasZipOptions && (
        <div>
          <p className="text-xs uppercase tracking-wider mb-2 font-medium" style={{ color: INK_SOFT }}>
            Zip Option
          </p>
          <div className="flex gap-2 flex-wrap">
            {zipOptions.map((opt) => {
              const active = activeZip === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onZipChange(opt)}
                  className="h-9 px-4 rounded-full text-xs font-medium transition-colors"
                  style={{
                    border: `1px solid ${active ? ACCENT : LINE}`,
                    background: active ? ACCENT : PAPER,
                    color: active ? '#FFFFFF' : INK,
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <AddonSelector
        label="Matching Pant"
        options={pantOptions}
        activeId={activePantId}
        onChange={onPantChange}
        formatINR={formatINR}
      />

      <AddonSelector
        label="Matching Shawl / Dupatta"
        options={shawlOptions}
        activeId={activeShawlId}
        onChange={onShawlChange}
        formatINR={formatINR}
      />
    </div>
  );
}
