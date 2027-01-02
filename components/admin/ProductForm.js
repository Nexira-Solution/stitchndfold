'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Plus, Trash2, Upload, Loader2, X } from 'lucide-react';
import { INDIAN_STATES } from '@/lib/indianStates';
import ProductSizeChartSelector from '@/components/admin/ProductSizeChartSelector';
import {
  normalizeSizeChart,
  getDisplayableRows,
  validateSizeChartMeasurements,
} from '@/lib/sizeChart';

// Design tokens — same teal / gold / cream system as the rest of the site.
// Palette: #064E4A #C49A45 #FFFDF5 #172A29 #E7DCC5
const INK = '#172A29';
const INK_SOFT = '#6B7C7A';
const TEAL = '#064E4A';
const WASH = '#F5EFE0';
const LINE = '#E7DCC5';
const PAPER = '#FFFDF5';
const DISABLED_BG = '#F1EBDC';

const MAX_VARIANT_IMAGES = 5;
const SLEEVE_CHOICES = ['Full Sleeve', 'Half Sleeve', 'Elbow Sleeve', 'Sleeveless'];

function padImages(arr) {
  const clean = Array.isArray(arr) ? arr.slice(0, MAX_VARIANT_IMAGES) : [];
  while (clean.length < MAX_VARIANT_IMAGES) clean.push('');
  return clean;
}

function emptySize() {
  // price '' = "use the variant price"
  return { size: '', stock: 0, sku: '', price: '' };
}

function emptyVariant() {
  return {
    color: '',
    colorHex: '#064E4A',
    selectedSleeves: [],
    images: padImages([]),
    sleeveImages: [],
    price: '',
    compareAtPrice: '',
    sizes: [emptySize()],
  };
}

function emptyAddonOption() {
  return { name: '', image: '', price: '', stock: '', sku: '' };
}

// Existing products may have sizes with no price (null/undefined) or no sleeveImages.
function normalizeVariants(variants, fallbackSleeves = []) {
  return (variants || []).map((v) => {
    const existingSleeveImages = Array.isArray(v.sleeveImages)
      ? v.sleeveImages
          .filter((si) => si?.sleeve)
          .map((si) => ({
            sleeve: si.sleeve,
            images: padImages(si.images),
          }))
      : [];
    const selectedSleeves = existingSleeveImages.length
      ? existingSleeveImages.map((si) => si.sleeve)
      : Array.isArray(fallbackSleeves)
      ? [...fallbackSleeves]
      : [];
    return {
      ...v,
      selectedSleeves,
      images: padImages(v.images),
      sleeveImages: existingSleeveImages,
      sizes: (v.sizes || []).map((s) => ({ ...s, price: s.price ?? '' })),
    };
  });
}

// Shared input style
const inputStyle = {
  border: `1px solid ${LINE}`,
  borderRadius: '4px',
  padding: '8px 12px',
  fontSize: '14px',
  fontFamily: 'sans-serif',
  color: INK,
  background: PAPER,
  width: '100%',
  outline: 'none',
  marginTop: '4px',
};

const labelStyle = {
  fontSize: '12px',
  fontWeight: '500',
  color: INK_SOFT,
  fontFamily: 'sans-serif',
};

const cardStyle = {
  background: PAPER,
  border: `1px solid ${LINE}`,
  borderRadius: '6px',
  padding: '20px',
  marginBottom: '16px',
};

const sectionHeadStyle = {
  fontSize: '11px',
  fontWeight: '500',
  color: TEAL,
  textTransform: 'uppercase',
  letterSpacing: '0.14em',
  fontFamily: 'sans-serif',
  marginBottom: '12px',
};

function ImageSlot({ value, onChange, onRemove, showRemove }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onChange(data.url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex items-center gap-2 mb-2">
      <div
        onClick={() => !uploading && fileRef.current?.click()}
        className="shrink-0 overflow-hidden relative"
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '4px',
          border: `1.5px dashed ${TEAL}`,
          background: WASH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        {value ? (
          <img src={value} alt="" className="w-full h-full object-cover" />
        ) : uploading ? (
          <Loader2 size={16} className="animate-spin" style={{ color: INK }} />
        ) : (
          <Upload size={14} style={{ color: TEAL }} />
        )}
        {uploading && value && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(255,253,245,0.7)' }}>
            <Loader2 size={14} className="animate-spin" style={{ color: INK }} />
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

      <input
        placeholder="https://... or click thumbnail to upload"
        style={{ ...inputStyle, marginTop: 0, flex: 1 }}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => (e.target.style.borderColor = TEAL)}
        onBlur={(e) => (e.target.style.borderColor = LINE)}
      />

      {showRemove && (
        <button type="button" onClick={onRemove} style={{ color: INK_SOFT, flexShrink: 0 }} aria-label="Remove image">
          <X size={15} />
        </button>
      )}
    </div>
  );
}

// Compact low-height upload slot (~20% height of a square card) used in the 5-image grid.
function ImageGridSlot({ index, value, onChange, disabled = false, onBlocked }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  function triggerPicker() {
    if (disabled) {
      if (onBlocked) onBlocked();
      return;
    }
    if (!uploading) fileRef.current?.click();
  }

  async function handleFile(e) {
    if (disabled) {
      e.target.value = '';
      if (onBlocked) onBlocked();
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (JPG, PNG, WebP)');
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image size must be less than 10MB');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onChange(data.url);
      toast.success(`Image ${index + 1} uploaded`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="flex flex-col gap-1 min-w-0 w-full sm:w-[112px] sm:shrink-0">
      <div
        onClick={triggerPicker}
        className="relative w-full aspect-square sm:w-[112px] sm:h-[112px] overflow-hidden flex items-center justify-center transition-opacity hover:opacity-90"
        style={{
          borderRadius: '8px',
          border: disabled
            ? `1.5px dashed ${LINE}`
            : value
            ? `1.5px solid ${LINE}`
            : `1.5px dashed ${TEAL}`,
          background: disabled ? DISABLED_BG : value ? PAPER : WASH,
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.65 : 1,
        }}
        title={
          disabled
            ? 'Select a sleeve type first'
            : value
            ? `Replace image ${index + 1}`
            : `Upload image ${index + 1}`
        }
      >
        <span
          className="absolute top-1.5 left-1.5 z-10 flex items-center justify-center text-[9px] font-semibold"
          style={{
            width: '17px',
            height: '17px',
            borderRadius: '9999px',
            background: value ? TEAL : 'rgba(255,253,245,0.92)',
            color: value ? PAPER : TEAL,
            border: `1px solid ${value ? TEAL : LINE}`,
            fontFamily: 'sans-serif',
          }}
        >
          {index + 1}
        </span>

        {value && !uploading && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            aria-label={`Remove image ${index + 1}`}
            className="absolute top-1.5 right-1.5 z-10 flex items-center justify-center"
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '9999px',
              background: 'rgba(23,42,41,0.78)',
              color: '#FFFFFF',
              cursor: 'pointer',
            }}
          >
            <X size={10} />
          </button>
        )}

        {value ? (
          <img src={value} alt={`Image ${index + 1}`} className="w-full h-full object-contain p-0.5" />
        ) : uploading ? (
          <Loader2 size={18} className="animate-spin" style={{ color: TEAL }} />
        ) : (
          <div className="flex flex-col items-center gap-1 px-2 text-center">
            <Upload size={16} style={{ color: disabled ? INK_SOFT : TEAL }} />
            <span style={{ fontSize: '10.5px', color: INK_SOFT, fontFamily: 'sans-serif', fontWeight: 500 }}>
              Upload
            </span>
          </div>
        )}

        {uploading && value && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(255,253,245,0.75)' }}>
            <Loader2 size={16} className="animate-spin" style={{ color: TEAL }} />
          </div>
        )}
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" disabled={disabled} onChange={handleFile} />
      <input
        placeholder="Paste URL"
        disabled={disabled}
        style={{
          ...inputStyle,
          marginTop: 0,
          padding: '3px 6px',
          fontSize: '10.5px',
          background: disabled ? DISABLED_BG : PAPER,
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        value={value}
        onChange={(e) => {
          if (disabled) {
            if (onBlocked) onBlocked();
            return;
          }
          onChange(e.target.value);
        }}
        onFocus={(e) => (e.target.style.borderColor = TEAL)}
        onBlur={(e) => (e.target.style.borderColor = LINE)}
      />
    </div>
  );
}

function ProductVideoUploader({ value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      toast.error('Please select a valid video file (MP4, WebM, MOV)');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      toast.error('Video size must be less than 25MB');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'products/videos');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onChange(data.url);
      toast.success('Product video uploaded successfully');
    } catch (err) {
      toast.error(err.message || 'Video upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div style={cardStyle}>
      <p style={sectionHeadStyle}>Product Video (Optional · Maximum 1 Video)</p>
      <p style={{ fontSize: '12px', color: INK_SOFT, fontFamily: 'sans-serif', marginBottom: '12px' }}>
        Add an optional showcase video. Customers can play and pause it directly in the product details gallery.
      </p>

      {value ? (
        <div className="space-y-3">
          <div className="relative rounded overflow-hidden border border-[#E7DCC5] bg-black max-w-sm">
            <video src={value} controls playsInline className="w-full max-h-56 object-contain" />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="text-xs font-medium px-3 py-1.5 rounded border border-[#064E4A] text-[#064E4A] hover:bg-[#F5EFE0] transition-colors"
            >
              {uploading ? 'Uploading...' : 'Replace Video'}
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-xs font-medium px-3 py-1.5 rounded border border-red-300 text-red-600 hover:bg-red-50 transition-colors"
            >
              Remove Video
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded bg-[#064E4A] text-white hover:bg-[#064E4A]/90 transition-colors disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Uploading video...</span>
                </>
              ) : (
                <>
                  <Upload size={13} />
                  <span>Upload Product Video</span>
                </>
              )}
            </button>
            <span style={{ fontSize: '12px', color: INK_SOFT, fontFamily: 'sans-serif' }}>or enter video URL:</span>
          </div>
          <input
            placeholder="https://... (direct video URL)"
            style={{ ...inputStyle, marginTop: 4 }}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )}
      <input ref={fileRef} type="file" accept="video/mp4,video/webm,video/quicktime,video/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

// Reusable editor for a list of named add-on options (pants / shawls).
// Each option gets its own image, extra price (added on top of the
// variant price when a customer picks it), stock, and optional SKU.
function AddonOptionsEditor({ title, options, onAdd, onUpdate, onRemove }) {
  return (
    <div style={cardStyle}>
      <div className="flex items-center justify-between mb-3">
        <p style={{ ...sectionHeadStyle, marginBottom: 0 }}>{title}</p>
        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-1 text-sm font-medium px-3 py-1.5"
          style={{
            background: PAPER,
            color: TEAL,
            border: `1px solid ${TEAL}`,
            borderRadius: '4px',
            fontFamily: 'sans-serif',
            cursor: 'pointer',
          }}
        >
          <Plus size={14} /> Add {title.replace(/s$/, '')}
        </button>
      </div>
      <p style={{ fontSize: '12px', color: INK_SOFT, fontFamily: 'sans-serif', marginBottom: options.length ? '12px' : 0 }}>
        Leave empty if {title.toLowerCase()} don't apply to this product. The price entered is ADDED
        on top of the variant/size price when a customer selects it. Customers can also choose "None".
      </p>

      {options.map((opt, idx) => (
        <div
          key={idx}
          className="flex flex-col sm:flex-row sm:items-start gap-3 mb-3 pb-3"
          style={{ borderBottom: idx < options.length - 1 ? `1px solid ${LINE}` : 'none' }}
        >
          <ImageSlot
            value={opt.image}
            onChange={(url) => onUpdate(idx, 'image', url)}
            onRemove={() => onUpdate(idx, 'image', '')}
            showRemove={!!opt.image}
          />
          <div className="grid sm:grid-cols-4 gap-2 flex-1">
            <input
              placeholder="Name (e.g. Cotton Palazzo)"
              style={{ ...inputStyle, marginTop: 0 }}
              value={opt.name}
              onChange={(e) => onUpdate(idx, 'name', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = LINE)}
            />
            <input
              type="number"
              placeholder="Extra price ₹"
              style={{ ...inputStyle, marginTop: 0 }}
              value={opt.price}
              onChange={(e) => onUpdate(idx, 'price', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = LINE)}
            />
            <input
              type="number"
              placeholder="Stock"
              style={{ ...inputStyle, marginTop: 0 }}
              value={opt.stock}
              onChange={(e) => onUpdate(idx, 'stock', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = LINE)}
            />
            <input
              placeholder="SKU (optional)"
              style={{ ...inputStyle, marginTop: 0 }}
              value={opt.sku}
              onChange={(e) => onUpdate(idx, 'sku', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = LINE)}
            />
          </div>
          <button
            type="button"
            onClick={() => onRemove(idx)}
            style={{ color: INK_SOFT, cursor: 'pointer', flexShrink: 0, marginTop: '12px' }}
            aria-label="Remove option"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function ProductForm({ initial, productId }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(() => {
    const base = initial || {
      name: '', slug: '', sku: '', description: '', category: '', fabric: '', tags: [], weight: '',
      video: '',
      variants: [emptyVariant()],
      sizeChart: normalizeSizeChart(null),
      sleeveOptions: [],
      zipOptions: [],
      pantOptions: [],
      shawlOptions: [],
      freeShipping: false,
      freeShippingStates: [],
      isBestSeller: false, isTopSeller: false, isActiveSeller: true, isFeatured: false, isActive: true,
      isReadyToShip: false,
    };
    return {
      ...base,
      video: base.video || '',
      weight: base.weight > 0 ? base.weight : '',
      variants: normalizeVariants(base.variants, base.sleeveOptions),
      sizeChart: normalizeSizeChart(base.sizeChart, base.category, base.sizeChartTable),
      sleeveOptions: base.sleeveOptions || [],
      zipOptions: base.zipOptions || [],
      pantOptions: (base.pantOptions || []).map((o) => ({ ...o })),
      shawlOptions: (base.shawlOptions || []).map((o) => ({ ...o })),
      freeShipping: !!base.freeShipping,
      freeShippingStates: base.freeShippingStates || [],
    };
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const errorBoxRef = useRef(null);
  // 'off' | 'all' (free in every state) | 'states' (free only in the ticked states)
  const [shipMode, setShipMode] = useState(() =>
    initial?.freeShipping ? 'all' : initial?.freeShippingStates?.length ? 'states' : 'off'
  );

  function clearError(key) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function isValidImageUrl(url) {
    const trimmed = String(url || '').trim();
    return /^https?:\/\/.+/i.test(trimmed) || trimmed.startsWith('/');
  }

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then((d) => setCategories(d.categories || []));
  }, []);

  function update(field, value) {
    clearError(field);
    setForm((f) => ({ ...f, [field]: value }));
  }

  function toggleArrayValue(field, value) {
    setForm((f) => {
      const current = f[field] || [];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...f, [field]: next };
    });
  }

  function updateVariant(idx, field, value) {
    clearError(`variants.${idx}.${field}`);
    if (field === 'price') clearError(`variants.${idx}.compareAtPrice`);
    setForm((f) => { const v = [...f.variants]; v[idx] = { ...v[idx], [field]: value }; return { ...f, variants: v }; });
  }

  function toggleVariantSleeve(vIdx, sleeve) {
    clearError(`variants.${vIdx}.sleeves`);
    clearError(`variants.${vIdx}.sleeveImages.${sleeve}`);
    setForm((f) => {
      const variants = [...f.variants];
      const v = variants[vIdx];
      const current = v.selectedSleeves || [];
      const exists = current.includes(sleeve);
      const nextSleeves = exists
        ? current.filter((s) => s !== sleeve)
        : SLEEVE_CHOICES.filter((s) => s === sleeve || current.includes(s));

      // Keep existing uploaded sleeveImages intact in case admin toggles back on.
      let sleeveImages = [...(v.sleeveImages || [])];
      if (!exists && !sleeveImages.some((si) => si.sleeve === sleeve)) {
        sleeveImages.push({ sleeve, images: padImages([]) });
      }
      variants[vIdx] = { ...v, selectedSleeves: nextSleeves, sleeveImages };
      return { ...f, variants };
    });
  }

  function getSleeveImages(variant, sleeve) {
    const entry = (variant.sleeveImages || []).find((si) => si.sleeve === sleeve);
    return padImages(entry?.images);
  }

  function updateSleeveImage(vIdx, sleeve, imgIdx, value) {
    clearError(`variants.${vIdx}.sleeveImages.${sleeve}`);
    setForm((f) => {
      const variants = [...f.variants];
      const current = [...(variants[vIdx].sleeveImages || [])];
      const entryIdx = current.findIndex((si) => si.sleeve === sleeve);
      if (entryIdx >= 0) {
        const imgs = padImages(current[entryIdx].images);
        imgs[imgIdx] = value;
        current[entryIdx] = { ...current[entryIdx], images: imgs };
      } else {
        const imgs = padImages([]);
        imgs[imgIdx] = value;
        current.push({ sleeve, images: imgs });
      }
      variants[vIdx] = { ...variants[vIdx], sleeveImages: current };
      return { ...f, variants };
    });
  }

  function updateSize(vIdx, sIdx, field, value) {
    clearError(`variants.${vIdx}.sizes`);
    setForm((f) => {
      const variants = [...f.variants];
      const sizes = [...variants[vIdx].sizes];
      sizes[sIdx] = { ...sizes[sIdx], [field]: value };
      variants[vIdx] = { ...variants[vIdx], sizes };
      return { ...f, variants };
    });
  }

  function addSize(vIdx) {
    setForm((f) => {
      const variants = [...f.variants];
      variants[vIdx] = { ...variants[vIdx], sizes: [...variants[vIdx].sizes, emptySize()] };
      return { ...f, variants };
    });
  }

  function removeSize(vIdx, sIdx) {
    setForm((f) => {
      const variants = [...f.variants];
      variants[vIdx] = { ...variants[vIdx], sizes: variants[vIdx].sizes.filter((_, i) => i !== sIdx) };
      return { ...f, variants };
    });
  }

  function addVariant() { setForm((f) => ({ ...f, variants: [...f.variants, emptyVariant()] })); }
  function removeVariant(idx) { setForm((f) => ({ ...f, variants: f.variants.filter((_, i) => i !== idx) })); }

  // Pant / Shawl option list handlers — same shape, different field name.
  function addAddonOption(field) {
    setForm((f) => ({ ...f, [field]: [...(f[field] || []), emptyAddonOption()] }));
  }
  function updateAddonOption(field, idx, key, value) {
    setForm((f) => {
      const list = [...(f[field] || [])];
      list[idx] = { ...list[idx], [key]: value };
      return { ...f, [field]: list };
    });
  }
  function removeAddonOption(field, idx) {
    setForm((f) => ({ ...f, [field]: (f[field] || []).filter((_, i) => i !== idx) }));
  }

  function validateForm() {
    const next = {};

    if (!String(form.name || '').trim()) {
      next.name = 'Product name is required';
    }
    const categoryId = form.category?._id || form.category || '';
    if (!categoryId) {
      next.category = 'Please select a category';
    }
    if (form.weight !== '' && form.weight != null) {
      const w = Number(form.weight);
      if (Number.isNaN(w) || w < 0) {
        next.weight = 'Weight must be 0 or greater';
      }
    }

    if (shipMode === 'states' && (form.freeShippingStates || []).length === 0) {
      next.freeShippingStates = 'Select at least one state for free shipping, or choose another option';
    }

    if (form.sizeChart?.enabled) {
      const scValid = validateSizeChartMeasurements(form.sizeChart);
      if (!scValid.valid) {
        next.sizeChart = scValid.error;
      } else if (!form.sizeChart.templateId && getDisplayableRows(form.sizeChart).length === 0) {
        next.sizeChart = 'Please select a Size Chart template or customize your chart, or uncheck Enable Size Chart';
      } else if (getDisplayableRows(form.sizeChart).length === 0) {
        next.sizeChart = 'Select at least one size with measurements, or uncheck Enable Size Chart';
      }
    }

    if (!Array.isArray(form.variants) || form.variants.length === 0) {
      next.variants = 'Add at least one colour variant';
    } else {
      const seenColors = new Set();
      form.variants.forEach((v, vIdx) => {
        const label = `Variant ${vIdx + 1}`;
        const colorTrim = String(v.color || '').trim();
        const display = colorTrim ? `${label} (${colorTrim})` : label;

        if (!colorTrim) {
          next[`variants.${vIdx}.color`] = `${label}: Colour name is required`;
        } else {
          const lower = colorTrim.toLowerCase();
          if (seenColors.has(lower)) {
            next[`variants.${vIdx}.color`] = `${display}: Duplicate colour name — each variant must have a unique colour`;
          }
          seenColors.add(lower);
        }

        const price = Number(v.price);
        if (v.price === '' || v.price == null || Number.isNaN(price) || price <= 0) {
          next[`variants.${vIdx}.price`] = `${display}: Enter a valid default price greater than ₹0`;
        }

        if (v.compareAtPrice !== '' && v.compareAtPrice != null && Number(v.compareAtPrice) > 0) {
          const cmp = Number(v.compareAtPrice);
          if (Number.isNaN(cmp) || cmp < 0) {
            next[`variants.${vIdx}.compareAtPrice`] = `${display}: Enter a valid compare-at price`;
          } else if (!Number.isNaN(price) && price > 0 && cmp < price) {
            next[`variants.${vIdx}.compareAtPrice`] = `${display}: Compare-at price should be greater than or equal to ₹${price}`;
          }
        }

        const selectedSleeves = v.selectedSleeves || [];
        if (selectedSleeves.length === 0) {
          next[`variants.${vIdx}.sleeves`] = `${display}: Select at least one sleeve type (Full Sleeve, Half Sleeve, etc.)`;
        } else {
          selectedSleeves.forEach((sleeve) => {
            const imgs = getSleeveImages(v, sleeve).map((u) => String(u || '').trim()).filter(Boolean);
            if (imgs.length === 0) {
              next[`variants.${vIdx}.sleeveImages.${sleeve}`] = `${display} · ${sleeve}: Upload at least 1 image (up to ${MAX_VARIANT_IMAGES})`;
            } else if (imgs.some((u) => !isValidImageUrl(u))) {
              next[`variants.${vIdx}.sleeveImages.${sleeve}`] = `${display} · ${sleeve}: One or more image URLs are invalid`;
            }
          });
        }

        const sizes = Array.isArray(v.sizes) ? v.sizes : [];
        const nonEmptySizes = sizes.filter((s) => String(s?.size || '').trim());
        if (nonEmptySizes.length === 0) {
          next[`variants.${vIdx}.sizes`] = `${display}: Add at least one size (e.g. S, M, Free Size)`;
        } else {
          const seenSizes = new Set();
          for (const s of nonEmptySizes) {
            const sKey = s.size.trim().toLowerCase();
            if (seenSizes.has(sKey)) {
              next[`variants.${vIdx}.sizes`] = `${display}: Duplicate size "${s.size.trim()}"`;
              break;
            }
            seenSizes.add(sKey);

            const st = Number(s.stock);
            if (s.stock === '' || s.stock == null || Number.isNaN(st) || st < 0 || !Number.isInteger(st)) {
              next[`variants.${vIdx}.sizes`] = `${display}: Stock for size "${s.size.trim()}" must be a whole number (0 or more)`;
              break;
            }
            if (s.price !== '' && s.price != null) {
              const sp = Number(s.price);
              if (Number.isNaN(sp) || sp <= 0) {
                next[`variants.${vIdx}.sizes`] = `${display}: Price for size "${s.size.trim()}" must be greater than ₹0`;
                break;
              }
            }
          }
        }
      });
    }

    return next;
  }

  async function submit(e) {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstMessage = Object.values(validationErrors)[0];
      toast.error(firstMessage);
      setTimeout(() => errorBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30);
      return;
    }
    setErrors({});

    setSaving(true);
    // Note: sku is intentionally omitted — it's auto-generated/managed server-side
    // based on the product's category (see /api/products and /api/products/[id]).
    // Union of all sleeve types chosen inside every colour variant
    const combinedSleeves = SLEEVE_CHOICES.filter((s) =>
      form.variants.some((v) => (v.selectedSleeves || []).includes(s))
    );

    const payload = {
      ...form,
      name: form.name.trim(),
      weight: Math.max(0, Number(form.weight) || 0), // grams, manual entry
      sizeChart: form.sizeChart || normalizeSizeChart(null),
      sleeveOptions: combinedSleeves,
      zipOptions: form.zipOptions || [],
      // Free shipping: everywhere, or only in the selected states
      freeShipping: shipMode === 'all',
      freeShippingStates: shipMode === 'states' ? (form.freeShippingStates || []) : [],
      video: (form.video || '').trim(),
      pantOptions: (form.pantOptions || [])
        .filter((o) => o.name?.trim())
        .map((o) => ({
          name: o.name.trim(),
          image: o.image || '',
          price: Number(o.price) || 0,
          stock: Number(o.stock) || 0,
          sku: o.sku || '',
        })),
      shawlOptions: (form.shawlOptions || [])
        .filter((o) => o.name?.trim())
        .map((o) => ({
          name: o.name.trim(),
          image: o.image || '',
          price: Number(o.price) || 0,
          stock: Number(o.stock) || 0,
          sku: o.sku || '',
        })),
      variants: form.variants.map((v) => {
        const selectedSleeves = v.selectedSleeves || [];
        const cleanedSleeveImages = (v.sleeveImages || [])
          .filter((si) => si?.sleeve && selectedSleeves.includes(si.sleeve))
          .map((si) => ({
            sleeve: si.sleeve,
            images: (si.images || [])
              .map((u) => String(u || '').trim())
              .filter(Boolean)
              .slice(0, MAX_VARIANT_IMAGES),
          }))
          .filter((si) => si.images.length > 0);

        // Populate variant.images from the first sleeve images so product cards always have thumbnails.
        const fallbackFromSleeves = cleanedSleeveImages.flatMap((si) => si.images).slice(0, MAX_VARIANT_IMAGES);
        const { selectedSleeves: _omit, ...restVariant } = v;
        return {
          ...restVariant,
          color: String(v.color || '').trim(),
          price: Number(v.price),
          compareAtPrice: Number(v.compareAtPrice) || 0,
          images: fallbackFromSleeves,
          sleeveImages: cleanedSleeveImages,
          sizes: v.sizes
            .filter((s) => String(s?.size || '').trim())
            .map((s) => ({
              ...s,
              size: s.size.trim(),
              stock: Number(s.stock),
              // blank = use the variant price
              price: s.price === '' || s.price == null ? null : Number(s.price),
            })),
        };
      }),
    };
    delete payload.sku;

    const url = productId ? `/api/products/${productId}` : '/api/products';
    const method = productId ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      toast.success(productId ? 'Product updated' : 'Product created');
      router.push('/admin/products');
    } else {
      toast.error(data.error || 'Something went wrong');
    }
  }

  const errorList = Object.values(errors);

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {errorList.length > 0 && (
        <div
          ref={errorBoxRef}
          role="alert"
          className="p-4 rounded-md"
          style={{
            background: '#FEF2F2',
            border: '1px solid #FCA5A5',
            color: '#991B1B',
            fontFamily: 'sans-serif',
          }}
        >
          <p className="text-sm font-semibold mb-1.5">
            Please fix {errorList.length} {errorList.length === 1 ? 'issue' : 'issues'} before saving:
          </p>
          <ul className="list-disc list-inside space-y-0.5 text-xs">
            {errorList.map((msg, i) => (
              <li key={i}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Basic Info Card */}
      <div style={cardStyle}>
        <p style={sectionHeadStyle}>Product Details</p>
        <div style={{ height: '1px', background: LINE, marginBottom: '16px' }} />
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label style={labelStyle}>Product Name *</label>
            <input
              required
              style={{ ...inputStyle, borderColor: errors.name ? '#DC2626' : LINE }}
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = errors.name ? '#DC2626' : LINE)}
            />
            {errors.name && <p style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontFamily: 'sans-serif' }}>{errors.name}</p>}
          </div>
          <div>
            <label style={labelStyle}>SKU</label>
            <input
              disabled
              readOnly
              style={{ ...inputStyle, background: DISABLED_BG, color: INK_SOFT, cursor: 'not-allowed' }}
              value={form.sku || 'Auto-generated from category on save'}
              title="SKU is generated automatically from the product's category"
            />
          </div>
          <div>
            <label style={labelStyle}>Category *</label>
            <select
              required
              style={{ ...inputStyle, borderColor: errors.category ? '#DC2626' : LINE }}
              value={form.category?._id || form.category}
              onChange={(e) => update('category', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = errors.category ? '#DC2626' : LINE)}
            >
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            {errors.category && <p style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontFamily: 'sans-serif' }}>{errors.category}</p>}
          </div>
          <div>
            <label style={labelStyle}>Fabric</label>
            <input
              style={inputStyle}
              value={form.fabric}
              onChange={(e) => update('fabric', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = LINE)}
            />
          </div>
          <div>
            <label style={labelStyle}>Tags (comma separated)</label>
            <input
              style={inputStyle}
              value={Array.isArray(form.tags) ? form.tags.join(', ') : ''}
              onChange={(e) => update('tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = LINE)}
            />
          </div>
          <div>
            <label style={labelStyle}>Weight (grams)</label>
            <input
              type="number"
              min="0"
              step="1"
              placeholder="e.g. 450 (weight of one piece)"
              style={inputStyle}
              value={form.weight ?? ''}
              onChange={(e) => update('weight', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = LINE)}
            />
          </div>
          <div className="sm:col-span-2">
            <label style={labelStyle}>Description</label>
            <textarea
              style={{ ...inputStyle, resize: 'vertical' }}
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = TEAL)}
              onBlur={(e) => (e.target.style.borderColor = LINE)}
            />
          </div>

          {/* Zip options — product-level. Sleeve options are now directly inside each Variant below. */}
          <div className="sm:col-span-2">
            <label style={labelStyle}>
              Zip Type Options <span style={{ fontWeight: '400', textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
            </label>
            <div className="flex flex-wrap gap-3 mt-2">
              {['With Zip', 'Without Zip'].map((opt) => (
                <label key={opt} className="flex items-center gap-1.5 text-sm cursor-pointer" style={{ color: INK, fontFamily: 'sans-serif' }}>
                  <input
                    type="checkbox"
                    checked={(form.zipOptions || []).includes(opt)}
                    onChange={() => toggleArrayValue('zipOptions', opt)}
                    style={{ accentColor: TEAL, width: '15px', height: '15px' }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>

          {/* Free shipping: whole product, or only for selected states */}
          <div className="sm:col-span-2">
            <label style={labelStyle}>Free Shipping</label>
            <div className="flex flex-wrap gap-4 mt-2">
              {[
                ['off', 'Normal shipping'],
                ['all', 'Free in all states'],
                ['states', 'Free only in selected states'],
              ].map(([val, text]) => (
                <label key={val} className="flex items-center gap-1.5 text-sm cursor-pointer" style={{ color: INK, fontFamily: 'sans-serif' }}>
                  <input
                    type="radio"
                    name="freeShippingMode"
                    checked={shipMode === val}
                    onChange={() => setShipMode(val)}
                    style={{ accentColor: TEAL, width: '15px', height: '15px' }}
                  />
                  {text}
                </label>
              ))}
            </div>

            {shipMode === 'states' && (
              <div className="mt-3">
                <div className="flex gap-4 mb-2" style={{ fontSize: '12px', fontFamily: 'sans-serif' }}>
                  <button type="button" style={{ color: TEAL, fontWeight: 500 }} onClick={() => update('freeShippingStates', [...INDIAN_STATES])}>
                    Select all
                  </button>
                  <button type="button" style={{ color: INK_SOFT, fontWeight: 500 }} onClick={() => update('freeShippingStates', [])}>
                    Clear
                  </button>
                  <span style={{ color: INK_SOFT }}>{(form.freeShippingStates || []).length} selected</span>
                </div>
                <div
                  className="grid sm:grid-cols-3 gap-x-4 gap-y-1.5 p-3 overflow-y-auto"
                  style={{ border: `1px solid ${LINE}`, borderRadius: '4px', maxHeight: '180px' }}
                >
                  {INDIAN_STATES.map((st) => (
                    <label key={st} className="flex items-center gap-1.5 text-sm cursor-pointer" style={{ color: INK, fontFamily: 'sans-serif' }}>
                      <input
                        type="checkbox"
                        checked={(form.freeShippingStates || []).includes(st)}
                        onChange={() => toggleArrayValue('freeShippingStates', st)}
                        style={{ accentColor: TEAL, width: '15px', height: '15px' }}
                      />
                      {st}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <p style={{ fontSize: '11px', color: INK_SOFT, fontFamily: 'sans-serif', marginTop: '6px' }}>
              A free-shipping product adds no weight to the shipping charge. If every item in the cart ships free, shipping is ₹0.
            </p>
          </div>

          {/* Toggles */}
          <div className="sm:col-span-2 flex flex-wrap gap-4">
            {[
              ['isBestSeller', 'Bestseller'],
              ['isTopSeller', 'Top Seller'],
              ['isActiveSeller', 'Active Seller'],
              ['isFeatured', 'Featured'],
              ['isActive', 'Active (visible on site)'],
              ['isReadyToShip', 'Ready to Ship'],
            ].map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-2 text-sm cursor-pointer"
                style={{ color: INK_SOFT, fontFamily: 'sans-serif' }}
              >
                <input
                  type="checkbox"
                  checked={!!form[key]}
                  onChange={(e) => update(key, e.target.checked)}
                  style={{ accentColor: TEAL, width: '15px', height: '15px' }}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Variants Section — placed RIGHT BELOW Product Details */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 style={{ ...sectionHeadStyle, marginBottom: '2px' }}>Variants — Colour, Sleeve &amp; Images</h2>
            <p style={{ fontSize: '12px', color: INK_SOFT, fontFamily: 'sans-serif' }}>
              Add each colour as a variant (e.g. Red, Yellow), select its sleeve types (Full Sleeve, Half Sleeve), and upload up to 5 images for each.
            </p>
          </div>
          <button
            type="button"
            onClick={addVariant}
            className="flex items-center gap-1 text-sm font-medium px-4 py-2 transition-colors"
            style={{
              background: PAPER,
              color: TEAL,
              border: `1px solid ${TEAL}`,
              borderRadius: '4px',
              fontFamily: 'sans-serif',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = TEAL;
              e.currentTarget.style.color = PAPER;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = PAPER;
              e.currentTarget.style.color = TEAL;
            }}
          >
            <Plus size={16} /> Add Variant
          </button>
        </div>

        {form.variants.map((v, vIdx) => {
          const selectedSleeves = v.selectedSleeves || [];
          const hasSleeves = selectedSleeves.length > 0;
          const colorLabel = v.color?.trim() || `Colour ${vIdx + 1}`;
          const colorErr = errors[`variants.${vIdx}.color`];
          const priceErr = errors[`variants.${vIdx}.price`];
          const compareErr = errors[`variants.${vIdx}.compareAtPrice`];
          const sleeveErr = errors[`variants.${vIdx}.sleeves`];
          const sizesErr = errors[`variants.${vIdx}.sizes`];

          return (
            <div key={vIdx} style={cardStyle}>
              {/* Variant header */}
              <div
                className="flex justify-between items-center mb-3 pb-2"
                style={{ borderBottom: `1px solid ${LINE}` }}
              >
                <span className="flex items-center gap-2" style={{ fontWeight: '600', fontSize: '13px', color: INK, fontFamily: 'sans-serif' }}>
                  <span
                    className="inline-block w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ background: v.colorHex || '#064E4A', border: `1px solid ${LINE}` }}
                  />
                  Variant {vIdx + 1}{v.color?.trim() ? ` — ${v.color.trim()}` : ''}
                </span>
                {form.variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVariant(vIdx)}
                    style={{ color: INK_SOFT, cursor: 'pointer' }}
                    aria-label="Remove variant"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              {/* Colour & price row */}
              <div className="grid sm:grid-cols-4 gap-3 mb-4">
                <div>
                  <label style={labelStyle}>Colour Name *</label>
                  <input
                    placeholder="e.g. Red, Yellow"
                    style={{ ...inputStyle, borderColor: colorErr ? '#DC2626' : LINE }}
                    value={v.color}
                    onChange={(e) => updateVariant(vIdx, 'color', e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = TEAL)}
                    onBlur={(e) => (e.target.style.borderColor = colorErr ? '#DC2626' : LINE)}
                  />
                  {colorErr && <p style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontFamily: 'sans-serif' }}>{colorErr}</p>}
                </div>
                <div>
                  <label style={labelStyle}>Colour Swatch</label>
                  <input
                    type="color"
                    style={{ ...inputStyle, padding: '4px', height: '40px' }}
                    value={v.colorHex}
                    onChange={(e) => updateVariant(vIdx, 'colorHex', e.target.value)}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Default Price ₹ *</label>
                  <input
                    placeholder="e.g. 499"
                    type="number"
                    min="1"
                    style={{ ...inputStyle, borderColor: priceErr ? '#DC2626' : LINE }}
                    value={v.price}
                    onChange={(e) => updateVariant(vIdx, 'price', e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = TEAL)}
                    onBlur={(e) => (e.target.style.borderColor = priceErr ? '#DC2626' : LINE)}
                  />
                  {priceErr && <p style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontFamily: 'sans-serif' }}>{priceErr}</p>}
                </div>
                <div>
                  <label style={labelStyle}>Compare-at Price ₹</label>
                  <input
                    placeholder="e.g. 699"
                    type="number"
                    min="0"
                    style={{ ...inputStyle, borderColor: compareErr ? '#DC2626' : LINE }}
                    value={v.compareAtPrice}
                    onChange={(e) => updateVariant(vIdx, 'compareAtPrice', e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = TEAL)}
                    onBlur={(e) => (e.target.style.borderColor = compareErr ? '#DC2626' : LINE)}
                  />
                  {compareErr && <p style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontFamily: 'sans-serif' }}>{compareErr}</p>}
                </div>
              </div>

              {/* Sleeve selection directly INSIDE this colour variant (REQUIRED before image upload) */}
              <div
                className="mb-4 p-3 rounded"
                style={{
                  background: sleeveErr ? '#FEF2F2' : WASH,
                  border: `1px solid ${sleeveErr ? '#FCA5A5' : LINE}`,
                }}
              >
                <p style={{ fontSize: '12px', color: INK, fontFamily: 'sans-serif', fontWeight: '600', marginBottom: '6px' }}>
                  Sleeve Type(s) for {colorLabel} * <span style={{ fontWeight: '400', color: INK_SOFT }}>(select first to unlock 5 image slots per sleeve)</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {SLEEVE_CHOICES.map((opt) => {
                    const checked = selectedSleeves.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleVariantSleeve(vIdx, opt)}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-colors"
                        style={{
                          background: checked ? TEAL : PAPER,
                          color: checked ? PAPER : INK,
                          border: `1px solid ${checked ? TEAL : LINE}`,
                          fontFamily: 'sans-serif',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{checked ? '✓' : '+'}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {sleeveErr && (
                  <p style={{ fontSize: '11px', color: '#DC2626', marginTop: '6px', fontFamily: 'sans-serif', fontWeight: 500 }}>
                    {sleeveErr}
                  </p>
                )}
              </div>

              {/* Images: Locked until at least one sleeve type is chosen */}
              {hasSleeves ? (
                <div className="space-y-3 mb-5">
                  {selectedSleeves.map((sleeve) => {
                    const slotImages = getSleeveImages(v, sleeve);
                    const filledCount = slotImages.filter(Boolean).length;
                    const sleeveImgErr = errors[`variants.${vIdx}.sleeveImages.${sleeve}`];
                    return (
                      <div
                        key={sleeve}
                        className="p-3 rounded"
                        style={{
                          background: sleeveImgErr ? '#FEF2F2' : WASH,
                          border: `1px dashed ${sleeveImgErr ? '#DC2626' : TEAL}`,
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="flex items-center gap-2" style={{ fontSize: '12px', fontWeight: '600', color: INK, fontFamily: 'sans-serif' }}>
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ background: v.colorHex || '#064E4A', border: `1px solid ${LINE}` }}
                            />
                            {colorLabel} · {sleeve} — Images *
                          </span>
                          <span
                            className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                            style={{ background: PAPER, color: TEAL, border: `1px solid ${LINE}`, fontFamily: 'sans-serif' }}
                          >
                            {filledCount}/{MAX_VARIANT_IMAGES} uploaded
                          </span>
                        </div>
                        <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2 sm:gap-3">
                          {slotImages.map((img, imgIdx) => (
                            <ImageGridSlot
                              key={imgIdx}
                              index={imgIdx}
                              value={img}
                              onChange={(url) => updateSleeveImage(vIdx, sleeve, imgIdx, url)}
                            />
                          ))}
                        </div>
                        {sleeveImgErr && (
                          <p style={{ fontSize: '11px', color: '#DC2626', marginTop: '6px', fontFamily: 'sans-serif', fontWeight: 500 }}>
                            {sleeveImgErr}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="mb-5 p-3 rounded"
                  style={{ background: DISABLED_BG, border: `1px dashed ${sleeveErr ? '#DC2626' : LINE}` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p style={{ fontSize: '12px', color: sleeveErr ? '#DC2626' : INK_SOFT, fontFamily: 'sans-serif', fontWeight: 600 }}>
                      Select a sleeve type above to unlock image upload for {colorLabel}
                    </p>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10.5px] font-medium"
                      style={{ background: PAPER, color: INK_SOFT, border: `1px solid ${LINE}`, fontFamily: 'sans-serif' }}
                    >
                      Locked
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2 sm:gap-3">
                    {Array.from({ length: MAX_VARIANT_IMAGES }).map((_, imgIdx) => (
                      <ImageGridSlot
                        key={imgIdx}
                        index={imgIdx}
                        value=""
                        disabled
                        onChange={() => {}}
                        onBlocked={() =>
                          toast.error(`Please select a sleeve type for ${colorLabel} before uploading images`)
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes, Stock & Price */}
              <p style={{ fontSize: '12px', color: INK_SOFT, fontFamily: 'sans-serif', fontWeight: '600', marginBottom: '2px' }}>
                Sizes, Stock &amp; Price *
              </p>
              <p style={{ fontSize: '11px', color: INK_SOFT, fontFamily: 'sans-serif', marginBottom: '8px' }}>
                Leave a size's price blank to use the default price above. Customers see each size's price on the product page.
              </p>
              {sizesErr && (
                <p style={{ fontSize: '11px', color: '#DC2626', marginBottom: '8px', fontFamily: 'sans-serif', fontWeight: 500 }}>
                  {sizesErr}
                </p>
              )}
              {v.sizes.map((s, sIdx) => (
                <div key={sIdx} className="flex flex-wrap gap-2 mb-2 items-center">
                  <input
                    placeholder="Size (e.g. S, M, Free)"
                    style={{ ...inputStyle, width: '145px', marginTop: 0 }}
                    value={s.size}
                    onChange={(e) => updateSize(vIdx, sIdx, 'size', e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = TEAL)}
                    onBlur={(e) => (e.target.style.borderColor = LINE)}
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    style={{ ...inputStyle, width: '90px', marginTop: 0 }}
                    value={s.stock}
                    onChange={(e) => updateSize(vIdx, sIdx, 'stock', e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = TEAL)}
                    onBlur={(e) => (e.target.style.borderColor = LINE)}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Price ₹ (optional)"
                    style={{ ...inputStyle, width: '155px', marginTop: 0 }}
                    value={s.price ?? ''}
                    onChange={(e) => updateSize(vIdx, sIdx, 'price', e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = TEAL)}
                    onBlur={(e) => (e.target.style.borderColor = LINE)}
                  />
                  <input
                    placeholder="SKU (optional)"
                    style={{ ...inputStyle, flex: 1, minWidth: '120px', marginTop: 0 }}
                    value={s.sku}
                    onChange={(e) => updateSize(vIdx, sIdx, 'sku', e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = TEAL)}
                    onBlur={(e) => (e.target.style.borderColor = LINE)}
                  />
                  <button
                    type="button"
                    onClick={() => removeSize(vIdx, sIdx)}
                    style={{ color: INK_SOFT, cursor: 'pointer', flexShrink: 0 }}
                    aria-label="Remove size"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addSize(vIdx)}
                style={{ fontSize: '12px', color: TEAL, fontFamily: 'sans-serif', fontWeight: '500', cursor: 'pointer' }}
              >
                + Add size
              </button>
            </div>
          );
        })}
      </div>

      {/* Product Video Section */}
      <ProductVideoUploader
        value={form.video || ''}
        onChange={(url) => setForm((f) => ({ ...f, video: url }))}
      />

      {/* Product Size Chart Assignment */}
      <ProductSizeChartSelector
        value={form.sizeChart}
        onChange={(nextChart) => setForm((f) => ({ ...f, sizeChart: nextChart }))}
        categories={categories}
        productCategoryId={form.category?._id || form.category || ''}
        productId={productId || null}
        productSizes={(form.variants || []).flatMap((variant) =>
          (variant.sizes || []).map((size) => size.size)
        )}
      />

      {/* Pant Options — optional, product-level, admin can add any number */}
      <AddonOptionsEditor
        title="Pant Options"
        options={form.pantOptions}
        onAdd={() => addAddonOption('pantOptions')}
        onUpdate={(idx, key, value) => updateAddonOption('pantOptions', idx, key, value)}
        onRemove={(idx) => removeAddonOption('pantOptions', idx)}
      />

      {/* Shawl Options — optional, product-level, admin can add any number */}
      <AddonOptionsEditor
        title="Shawl Options"
        options={form.shawlOptions}
        onAdd={() => addAddonOption('shawlOptions')}
        onUpdate={(idx, key, value) => updateAddonOption('shawlOptions', idx, key, value)}
        onRemove={(idx) => removeAddonOption('shawlOptions', idx)}
      />

      {/* Submit button */}
      <button
        disabled={saving}
        className="w-full sm:w-auto px-8 py-3 font-medium text-sm transition-opacity"
        style={{
          background: TEAL,
          color: PAPER,
          border: 'none',
          borderRadius: '4px',
          fontFamily: 'sans-serif',
          fontSize: '14px',
          letterSpacing: '0.02em',
          cursor: saving ? 'not-allowed' : 'pointer',
          opacity: saving ? 0.6 : 1,
        }}
      >
        {saving ? 'Saving...' : productId ? 'Update Product' : 'Create Product'}
      </button>
    </form>
  );
}