'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Trash2,
  Plus,
  Store,
  Truck,
  Percent,
  PanelBottom,
  Video,
  Search,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Zap,
  Globe,
  MapPin,
} from 'lucide-react';
import { INDIAN_STATES } from '@/lib/indianStates';
import { getYouTubeId } from '@/lib/youtube';

const LIVE_DAYS = [
  ['yesterday', 'Yesterday (Replay)'],
  ['today', 'Today (Live)'],
  ['tomorrow', 'Tomorrow (Upcoming)'],
];

const DEFAULT_DELIVERY_OPTIONS = [
  { id: 'normal', label: 'Normal Delivery', eta: '7 days', extraCharge: 0, enabled: true, isDefault: true },
  { id: 'quick', label: 'Quick Delivery', eta: '1–3 days', extraCharge: 99, enabled: true, isDefault: false },
];

const DEFAULT_DELIVERY_PARTNERS = {
  tamilNaduPartner: 'ST Courier',
  tamilNaduTrackingUrl: 'https://stcourier.com/track/shipment?awb={awb}',
  otherStatesPartner: 'Delhivery B2B',
  otherStatesTrackingUrl: 'https://www.delhivery.com/track/package/{awb}',
  otherStatesDocsUrl: 'https://one.delhivery.com/developer-portal/documents/b2b/',
  internationalPartner: 'International Courier',
};

const TABS = [
  { id: 'general', label: 'General', icon: Store },
  { id: 'shipping', label: 'Delivery & Shipping', icon: Truck },
  { id: 'wholesale', label: 'Wholesale', icon: Percent },
  { id: 'footer', label: 'Footer & Links', icon: PanelBottom },
  { id: 'live', label: 'YouTube Live', icon: Video },
  { id: 'seo', label: 'SEO', icon: Search },
];

const inputCls =
  'w-full rounded-xl border border-[#E3D4D9] bg-[#F5ECF5]/60 px-3.5 py-2.5 text-sm text-[#3A2A24] placeholder:text-[#76605F]/60 outline-none transition-all focus:border-[#B86F66] focus:bg-white';
const compactInputCls =
  'w-full rounded-lg border border-[#E3D4D9] bg-white px-2.5 py-1.5 text-xs text-[#3A2A24] placeholder:text-[#76605F]/55 outline-none transition-all focus:border-[#B86F66]';
const labelCls = 'block text-xs font-semibold text-[#3A2A24] mb-1';
const hintCls = 'text-[11px] text-[#76605F] mt-1 leading-relaxed';
const sectionCardCls = 'bg-[#FCF9FC] rounded-2xl border border-[#E3D4D9] shadow-card p-4 sm:p-6 space-y-4';

function SectionHeader({ icon: Icon, title, description, right }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-dashed border-[#E3D4D9]">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="w-9 h-9 rounded-full bg-[#ECE0EC] text-[#B86F66] flex items-center justify-center shrink-0 mt-0.5">
            <Icon size={17} strokeWidth={1.9} />
          </span>
        )}
        <div>
          <h2 className="font-display text-lg font-semibold text-[#3A2A24] leading-snug">{title}</h2>
          {description && <p className="text-xs text-[#76605F] mt-0.5">{description}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
        style={{ background: checked ? '#7D8669' : '#D9CCD2' }}
      >
        <span
          className="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform"
          style={{ transform: checked ? 'translateX(22px)' : 'translateX(4px)' }}
        />
      </button>
      <span className="text-xs font-medium text-[#3A2A24]">{label}</span>
    </label>
  );
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [stateToAdd, setStateToAdd] = useState('');
  const [newCountry, setNewCountry] = useState({ country: '', countryCode: '', shippingCharge: '', freeShippingAbove: '' });
  const [newTier, setNewTier] = useState({ minQty: '', maxQty: '', discountType: 'percentage', discountValue: '', description: '' });
  const [newDelivery, setNewDelivery] = useState({ label: '', eta: '', extraCharge: '' });
  const [courierList, setCourierList] = useState([]);

  useEffect(() => {
    fetch('/api/couriers')
      .then((r) => r.json())
      .then((d) => setCourierList(d.couriers || []))
      .catch(() => {});

    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        const s = d.settings || {};
        setForm({
          ...s,
          stateShipping: s.stateShipping || [],
          internationalShipping: s.internationalShipping || [],
          internationalShippingEnabled: Boolean(s.internationalShippingEnabled),
          internationalPaymentEnabled: Boolean(s.internationalPaymentEnabled),
          wholesaleDiscountsEnabled: Boolean(s.wholesaleDiscountsEnabled),
          wholesaleTiers: s.wholesaleTiers || [],
          deliveryOptions:
            Array.isArray(s.deliveryOptions) && s.deliveryOptions.length
              ? s.deliveryOptions
              : DEFAULT_DELIVERY_OPTIONS,
          deliveryPartners: { ...DEFAULT_DELIVERY_PARTNERS, ...(s.deliveryPartners || {}) },
          liveStreams: {
            yesterday: { title: '', url: '', ...s.liveStreams?.yesterday },
            today: { title: '', url: '', ...s.liveStreams?.today },
            tomorrow: { title: '', url: '', ...s.liveStreams?.tomorrow },
          },
          footerExploreLinks: Array.isArray(s.footerExploreLinks) ? s.footerExploreLinks : [],
          footerSupportLinks: Array.isArray(s.footerSupportLinks) ? s.footerSupportLinks : [],
        });
        setDirty(false);
      })
      .catch(() => toast.error('Could not load settings'));
  }, []);

  function updateForm(updater) {
    setDirty(true);
    setForm((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  }

  function setField(field, value) {
    updateForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    if (e) e.preventDefault();
    if (!form) return;

    const badDay = LIVE_DAYS.find(([day]) => {
      const url = form.liveStreams[day].url.trim();
      return url && !getYouTubeId(url);
    });
    if (badDay) {
      setActiveTab('live');
      toast.error(`${badDay[1]}: not a valid YouTube link`);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setDirty(false);
        toast.success('Settings saved successfully');
      } else {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error || 'Could not save settings');
      }
    } catch {
      toast.error('Network error while saving settings');
    } finally {
      setSaving(false);
    }
  }

  // ── Delivery type helpers ──
  function addDeliveryOption() {
    const label = newDelivery.label.trim();
    if (!label) return toast.error('Delivery type name is required');
    const id =
      label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || `delivery-${Date.now()}`;
    if ((form.deliveryOptions || []).some((o) => o.id === id)) {
      return toast.error(`${label} already exists`);
    }
    updateForm((f) => ({
      ...f,
      deliveryOptions: [
        ...(f.deliveryOptions || []),
        {
          id,
          label,
          eta: newDelivery.eta.trim(),
          extraCharge: Math.max(0, Number(newDelivery.extraCharge) || 0),
          enabled: true,
          isDefault: (f.deliveryOptions || []).length === 0,
        },
      ],
    }));
    setNewDelivery({ label: '', eta: '', extraCharge: '' });
    toast.success(`${label} added — remember to Save`);
  }

  function updateDeliveryOption(idx, patch) {
    updateForm((f) => ({
      ...f,
      deliveryOptions: (f.deliveryOptions || []).map((o, i) => {
        if (patch.isDefault) {
          return i === idx ? { ...o, ...patch, isDefault: true } : { ...o, isDefault: false };
        }
        return i === idx ? { ...o, ...patch } : o;
      }),
    }));
  }

  function removeDeliveryOption(idx) {
    if ((form.deliveryOptions || []).length <= 1) {
      return toast.error('Keep at least one delivery type');
    }
    updateForm((f) => {
      const next = f.deliveryOptions.filter((_, i) => i !== idx);
      if (!next.some((o) => o.isDefault && o.enabled !== false)) {
        const firstEnabled = next.find((o) => o.enabled !== false) || next[0];
        if (firstEnabled) firstEnabled.isDefault = true;
      }
      return { ...f, deliveryOptions: next };
    });
  }

  // ── State shipping helpers ──
  function addStateRule() {
    if (!stateToAdd) return;
    if (form.stateShipping.some((r) => r.state === stateToAdd)) {
      return toast.error(`${stateToAdd} already has a rule`);
    }
    updateForm((f) => ({
      ...f,
      stateShipping: [
        ...f.stateShipping,
        { state: stateToAdd, enabled: true, pricePerKg: null, defaultShippingCharge: null, freeShippingAbove: null },
      ],
    }));
    setStateToAdd('');
  }

  function updateRule(idx, patch) {
    updateForm((f) => ({
      ...f,
      stateShipping: f.stateShipping.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  }

  function removeRule(idx) {
    updateForm((f) => ({ ...f, stateShipping: f.stateShipping.filter((_, i) => i !== idx) }));
  }

  // ── International helpers ──
  function addCountryRule() {
    const country = newCountry.country.trim();
    if (!country) return toast.error('Country name is required');
    if (form.internationalShipping.some((r) => r.country.toLowerCase() === country.toLowerCase())) {
      return toast.error(`${country} already has a shipping rule`);
    }
    const charge = Math.max(0, Number(newCountry.shippingCharge) || 0);
    const freeAbove = newCountry.freeShippingAbove !== '' ? Math.max(0, Number(newCountry.freeShippingAbove) || 0) : null;
    updateForm((f) => ({
      ...f,
      internationalShipping: [
        ...f.internationalShipping,
        {
          country,
          countryCode: newCountry.countryCode.trim().toUpperCase(),
          shippingCharge: charge,
          freeShippingAbove: freeAbove,
          enabled: true,
        },
      ],
    }));
    setNewCountry({ country: '', countryCode: '', shippingCharge: '', freeShippingAbove: '' });
  }

  function updateCountryRule(idx, patch) {
    updateForm((f) => ({
      ...f,
      internationalShipping: f.internationalShipping.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  }

  function removeCountryRule(idx) {
    updateForm((f) => ({ ...f, internationalShipping: f.internationalShipping.filter((_, i) => i !== idx) }));
  }

  // ── Wholesale helpers ──
  function addWholesaleTier() {
    const min = Number(newTier.minQty);
    const val = Number(newTier.discountValue);
    if (!min || min < 1) return toast.error('Minimum quantity must be at least 1');
    if (!val || val <= 0) return toast.error('Discount value must be greater than 0');
    const max = newTier.maxQty !== '' ? Number(newTier.maxQty) : null;
    if (max !== null && max < min) return toast.error('Max quantity must be ≥ min quantity');

    updateForm((f) => ({
      ...f,
      wholesaleTiers: [
        ...f.wholesaleTiers,
        {
          minQty: min,
          maxQty: max,
          discountType: newTier.discountType,
          discountValue: val,
          description:
            newTier.description.trim() ||
            `${val}${newTier.discountType === 'percentage' ? '%' : '₹'} off on ${min}${max ? `-${max}` : '+'} pieces`,
        },
      ].sort((a, b) => a.minQty - b.minQty),
    }));
    setNewTier({ minQty: '', maxQty: '', discountType: 'percentage', discountValue: '', description: '' });
  }

  function updateWholesaleTier(idx, patch) {
    updateForm((f) => ({
      ...f,
      wholesaleTiers: f.wholesaleTiers.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    }));
  }

  function removeWholesaleTier(idx) {
    updateForm((f) => ({ ...f, wholesaleTiers: f.wholesaleTiers.filter((_, i) => i !== idx) }));
  }

  // ── Delivery partner helper ──
  function updateDeliveryPartner(field, value) {
    updateForm((f) => ({
      ...f,
      deliveryPartners: {
        ...DEFAULT_DELIVERY_PARTNERS,
        ...(f.deliveryPartners || {}),
        [field]: value,
      },
    }));
  }

  // ── Footer helpers ──
  function addFooterLink(field) {
    updateForm((f) => ({ ...f, [field]: [...(f[field] || []), { label: '', href: '/' }] }));
  }

  function updateFooterLink(field, idx, patch) {
    updateForm((f) => ({
      ...f,
      [field]: (f[field] || []).map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }

  function removeFooterLink(field, idx) {
    updateForm((f) => ({ ...f, [field]: (f[field] || []).filter((_, i) => i !== idx) }));
  }

  // ── YouTube helper ──
  function updateLive(day, patch) {
    updateForm((f) => ({
      ...f,
      liveStreams: { ...f.liveStreams, [day]: { ...f.liveStreams[day], ...patch } },
    }));
  }

  const numOrNull = (v) => (v === '' ? null : Number(v));

  if (!form) {
    return (
      <div className="max-w-5xl space-y-4">
        <div className="h-9 w-48 rounded-xl bg-[#ECE0EC] animate-pulse" />
        <div className="h-12 w-full rounded-2xl bg-[#FCF9FC] border border-[#E3D4D9] animate-pulse" />
        <div className="h-64 w-full rounded-2xl bg-[#FCF9FC] border border-[#E3D4D9] animate-pulse" />
      </div>
    );
  }

  const availableStates = INDIAN_STATES.filter((s) => !form.stateShipping.some((r) => r.state === s));

  return (
    <form onSubmit={submit} className="max-w-5xl w-full pb-20 sm:pb-10 space-y-5">
      {/* ── Sticky Header & Save Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FCF9FC] rounded-2xl border border-[#E3D4D9] shadow-soft p-4 sm:px-6 sm:py-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#3A2A24] leading-tight">
            Store Settings
          </h1>
          <p className="text-xs text-[#76605F] mt-0.5">
            Easily manage your boutique details, delivery charges, footer links &amp; SEO.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {dirty ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]">
              <AlertCircle size={13} />
              Unsaved changes
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full bg-[#E6E9DF] text-[#5F684D]">
              <CheckCircle2 size={13} />
              All saved
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="btn-stitched px-5 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-60 whitespace-nowrap"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            <span>{saving ? 'Saving…' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* ── Clean Scrollable Tabs ── */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap transition-all shrink-0 cursor-pointer border"
              style={{
                background: active ? '#B86F66' : '#FCF9FC',
                color: active ? '#FFFFFF' : '#3A2A24',
                borderColor: active ? '#B86F66' : '#E3D4D9',
                boxShadow: active ? '0 8px 18px -10px rgba(151,78,80,0.55)' : 'none',
              }}
            >
              <Icon size={15} strokeWidth={active ? 2.1 : 1.75} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ═══════════════ TAB 1: GENERAL & CONTACT ═══════════════ */}
      {activeTab === 'general' && (
        <div className="space-y-5">
          <div className={sectionCardCls}>
            <SectionHeader
              icon={Store}
              title="Brand Identity"
              description="Shown across your website header, footer, and customer emails."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Store Name</label>
                <input
                  className={inputCls}
                  placeholder="Stitch & Fold"
                  value={form.storeName || ''}
                  onChange={(e) => setField('storeName', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Tagline</label>
                <input
                  className={inputCls}
                  placeholder="Thoughtfully Crafted"
                  value={form.tagline || ''}
                  onChange={(e) => setField('tagline', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={sectionCardCls}>
            <SectionHeader
              icon={MapPin}
              title="Contact & Studio Address"
              description="Used on the Contact page, footer, and order confirmation."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Email Address</label>
                <input
                  type="email"
                  className={inputCls}
                  placeholder="stitchndfold@gmail.com"
                  value={form.email || ''}
                  onChange={(e) => setField('email', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Display Phone Number</label>
                <input
                  className={inputCls}
                  placeholder="+91 9791042354"
                  value={form.phone || ''}
                  onChange={(e) => setField('phone', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>WhatsApp Number (with country code)</label>
                <input
                  className={inputCls}
                  placeholder="919791042354"
                  value={form.whatsapp || ''}
                  onChange={(e) => setField('whatsapp', e.target.value)}
                />
                <p className={hintCls}>Digits only, e.g. 91 followed by 10-digit mobile number.</p>
              </div>
              <div>
                <label className={labelCls}>Instagram Handle</label>
                <input
                  className={inputCls}
                  placeholder="@stitchndfold"
                  value={form.instagram || ''}
                  onChange={(e) => setField('instagram', e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Studio Address</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  placeholder="Full boutique address"
                  value={form.address || ''}
                  onChange={(e) => setField('address', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ TAB 2: DELIVERY & SHIPPING ═══════════════ */}
      {activeTab === 'shipping' && (
        <div className="space-y-5">
          {/* Delivery Types & Speed Charges */}
          <div className={sectionCardCls}>
            <SectionHeader
              icon={Zap}
              title="Delivery Types & Speed Charges"
              description="Normal Delivery (7 days) & Quick Delivery (1–3 days) shown on Checkout."
            />

            <div className="space-y-2.5">
              {(form.deliveryOptions || []).map((opt, idx) => (
                <div
                  key={opt.id || idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-xl border border-[#E3D4D9] bg-[#F5ECF5]/50"
                  style={{ opacity: opt.enabled === false ? 0.58 : 1 }}
                >
                  <div className="sm:col-span-4">
                    <label className="text-[10px] font-medium text-[#76605F] sm:hidden">Type Name</label>
                    <input
                      className={compactInputCls}
                      placeholder="e.g. Quick Delivery"
                      value={opt.label || ''}
                      onChange={(e) => updateDeliveryOption(idx, { label: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-medium text-[#76605F] sm:hidden">Estimated Days</label>
                    <input
                      className={compactInputCls}
                      placeholder="e.g. 1–3 days"
                      value={opt.eta || ''}
                      onChange={(e) => updateDeliveryOption(idx, { eta: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-medium text-[#76605F] sm:hidden">Extra Charge (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className={compactInputCls}
                      placeholder="₹0"
                      value={opt.extraCharge ?? 0}
                      onChange={(e) => updateDeliveryOption(idx, { extraCharge: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </div>
                  <div className="sm:col-span-3 flex items-center justify-between sm:justify-end gap-3 pt-1 sm:pt-0">
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#3A2A24] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={opt.enabled !== false}
                        onChange={(e) => updateDeliveryOption(idx, { enabled: e.target.checked })}
                        style={{ accentColor: '#7D8669' }}
                      />
                      Active
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#3A2A24] cursor-pointer">
                      <input
                        type="radio"
                        name="defaultDeliveryOption"
                        disabled={opt.enabled === false}
                        checked={Boolean(opt.isDefault)}
                        onChange={() => updateDeliveryOption(idx, { isDefault: true })}
                        style={{ accentColor: '#B86F66' }}
                      />
                      Default
                    </label>
                    <button
                      type="button"
                      onClick={() => removeDeliveryOption(idx)}
                      className="text-[#9A564E] hover:bg-[#F9E6E4] p-1.5 rounded-lg transition-colors"
                      title="Remove delivery type"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl border border-dashed border-[#D59E96] bg-[#ECE0EC]/40 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
              <div>
                <label className="text-[11px] font-medium text-[#76605F] block mb-1">New Type Name *</label>
                <input
                  placeholder="e.g. Same Day"
                  className={compactInputCls}
                  value={newDelivery.label}
                  onChange={(e) => setNewDelivery({ ...newDelivery, label: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#76605F] block mb-1">Estimated Days</label>
                <input
                  placeholder="e.g. 24 hours"
                  className={compactInputCls}
                  value={newDelivery.eta}
                  onChange={(e) => setNewDelivery({ ...newDelivery, eta: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#76605F] block mb-1">Extra Charge (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 149"
                  className={compactInputCls}
                  value={newDelivery.extraCharge}
                  onChange={(e) => setNewDelivery({ ...newDelivery, extraCharge: e.target.value })}
                />
              </div>
              <button
                type="button"
                onClick={addDeliveryOption}
                disabled={!newDelivery.label.trim()}
                className="btn-olive text-xs py-2 px-3 disabled:opacity-45"
              >
                <Plus size={14} /> Add Type
              </button>
            </div>
          </div>

          {/* Delivery Partners (Region Rules) — Admin managed */}
          <div className={sectionCardCls}>
            <SectionHeader
              icon={Truck}
              title="Regional Delivery Partners"
              description="Auto-assigns the courier partner on Checkout & new Orders based on customer state."
              right={
                <a
                  href="/admin/couriers"
                  className="text-xs font-medium text-[#B86F66] hover:text-[#3A2A24] underline shrink-0"
                >
                  Manage Saved Couriers
                </a>
              }
            />
            <datalist id="settings-courier-names">
              {courierList.map((c) => (
                <option key={c._id} value={c.name} />
              ))}
              <option value="ST Courier" />
              <option value="Delhivery B2B" />
            </datalist>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-[#7D8669]/30 bg-[#E6E9DF]/45 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5F684D]">
                  Inside Tamil Nadu
                </p>
                <div>
                  <label className={labelCls}>Partner Name</label>
                  <input
                    list="settings-courier-names"
                    className={inputCls}
                    placeholder="ST Courier"
                    value={form.deliveryPartners?.tamilNaduPartner || ''}
                    onChange={(e) => updateDeliveryPartner('tamilNaduPartner', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tracking URL Template</label>
                  <input
                    className={inputCls}
                    placeholder="https://stcourier.com/track/shipment?awb={awb}"
                    value={form.deliveryPartners?.tamilNaduTrackingUrl || ''}
                    onChange={(e) => updateDeliveryPartner('tamilNaduTrackingUrl', e.target.value)}
                  />
                  <p className={hintCls}>Use {'{awb}'} where the tracking number goes.</p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#D59E96]/50 bg-[#ECE0EC]/50 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A564E]">
                  Other Indian States
                </p>
                <div>
                  <label className={labelCls}>Partner Name</label>
                  <input
                    list="settings-courier-names"
                    className={inputCls}
                    placeholder="Delhivery B2B"
                    value={form.deliveryPartners?.otherStatesPartner || ''}
                    onChange={(e) => updateDeliveryPartner('otherStatesPartner', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tracking URL Template</label>
                  <input
                    className={inputCls}
                    placeholder="https://www.delhivery.com/track/package/{awb}"
                    value={form.deliveryPartners?.otherStatesTrackingUrl || ''}
                    onChange={(e) => updateDeliveryPartner('otherStatesTrackingUrl', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>API Docs / Portal URL (optional)</label>
                  <input
                    className={inputCls}
                    placeholder="https://one.delhivery.com/developer-portal/documents/b2b/"
                    value={form.deliveryPartners?.otherStatesDocsUrl || ''}
                    onChange={(e) => updateDeliveryPartner('otherStatesDocsUrl', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className={labelCls}>International Delivery Partner</label>
              <input
                className={inputCls}
                placeholder="International Courier"
                value={form.deliveryPartners?.internationalPartner || ''}
                onChange={(e) => updateDeliveryPartner('internationalPartner', e.target.value)}
              />
            </div>
          </div>

          {/* Default Shipping */}
          <div className={sectionCardCls}>
            <SectionHeader
              icon={Truck}
              title="Default Shipping Rates (India)"
              description="Applies to all states without a custom rule below."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className={labelCls}>Weight per Piece (g)</label>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={form.weightPerPiece ?? 0}
                  onChange={(e) => setField('weightPerPiece', Number(e.target.value))}
                />
              </div>
              <div>
                <label className={labelCls}>Price per Kg (₹)</label>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={form.pricePerKg ?? 0}
                  onChange={(e) => setField('pricePerKg', Number(e.target.value))}
                />
              </div>
              <div>
                <label className={labelCls}>Flat Fallback Charge (₹)</label>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={form.defaultShippingCharge ?? 0}
                  onChange={(e) => setField('defaultShippingCharge', Number(e.target.value))}
                />
              </div>
              <div>
                <label className={labelCls}>Free Shipping Above (₹)</label>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={form.freeShippingAbove ?? 0}
                  onChange={(e) => setField('freeShippingAbove', Number(e.target.value))}
                />
              </div>
            </div>
            <p className={hintCls}>
              Example: 250g per piece &amp; ₹60/kg means 3 pieces (750g) rounds up to 1kg → ₹60 shipping. Set Free Shipping Above to 0 to disable.
            </p>
          </div>

          {/* State-wise Shipping */}
          <div className={sectionCardCls}>
            <SectionHeader
              icon={MapPin}
              title="State-wise Overrides"
              description="Override rates for specific Indian states, or turn off delivery for a state."
            />

            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                className={`${inputCls} flex-1`}
                value={stateToAdd}
                onChange={(e) => setStateToAdd(e.target.value)}
              >
                <option value="">Select a state to add…</option>
                {availableStates.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addStateRule}
                disabled={!stateToAdd}
                className="btn-olive text-xs px-5 py-2.5 whitespace-nowrap disabled:opacity-45"
              >
                <Plus size={14} /> Add State Rule
              </button>
            </div>

            {form.stateShipping.length === 0 ? (
              <div className="text-center py-6 rounded-xl border border-dashed border-[#E3D4D9] bg-[#F5ECF5]/40">
                <p className="text-xs text-[#76605F]">No custom state rules yet. All states use default rates above.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs min-w-[520px]">
                  <thead>
                    <tr className="text-left text-[#76605F] border-b border-[#E3D4D9]">
                      <th className="py-2 pr-2 font-semibold">State</th>
                      <th className="py-2 px-2 font-semibold">Deliver</th>
                      <th className="py-2 px-2 font-semibold">₹ / kg</th>
                      <th className="py-2 px-2 font-semibold">Flat ₹</th>
                      <th className="py-2 px-2 font-semibold">Free above ₹</th>
                      <th className="py-2 pl-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {form.stateShipping.map((r, idx) => (
                      <tr key={r.state} className="border-b border-[#EDE2E6]" style={{ opacity: r.enabled === false ? 0.55 : 1 }}>
                        <td className="py-2 pr-2 font-medium text-[#3A2A24] whitespace-nowrap">{r.state}</td>
                        <td className="py-2 px-2">
                          <input
                            type="checkbox"
                            checked={r.enabled !== false}
                            onChange={(e) => updateRule(idx, { enabled: e.target.checked })}
                            style={{ accentColor: '#7D8669' }}
                          />
                        </td>
                        {['pricePerKg', 'defaultShippingCharge', 'freeShippingAbove'].map((field) => (
                          <td key={field} className="py-2 px-2">
                            <input
                              type="number"
                              min="0"
                              placeholder="default"
                              disabled={r.enabled === false}
                              className="w-24 rounded-lg border border-[#E3D4D9] bg-white px-2 py-1 text-xs disabled:bg-[#EDE2E6]/60"
                              value={r[field] ?? ''}
                              onChange={(e) => updateRule(idx, { [field]: numOrNull(e.target.value) })}
                            />
                          </td>
                        ))}
                        <td className="py-2 pl-2">
                          <button type="button" onClick={() => removeRule(idx)} className="text-[#9A564E] p-1 hover:bg-[#F9E6E4] rounded-lg">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* International Shipping */}
          <div className={sectionCardCls}>
            <SectionHeader
              icon={Globe}
              title="International Shipping"
              description="Configure global delivery countries and online payment access."
              right={
                <Toggle
                  checked={form.internationalShippingEnabled}
                  onChange={(val) => setField('internationalShippingEnabled', val)}
                  label="Enabled"
                />
              }
            />

            <Toggle
              checked={form.internationalPaymentEnabled}
              onChange={(val) => setField('internationalPaymentEnabled', val)}
              label="Allow international card payments at checkout"
            />

            <div className="p-3.5 rounded-xl border border-dashed border-[#D59E96] bg-[#ECE0EC]/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-end">
              <div>
                <label className="text-[11px] font-medium text-[#76605F] block mb-1">Country *</label>
                <input
                  placeholder="e.g. USA, UAE"
                  className={compactInputCls}
                  value={newCountry.country}
                  onChange={(e) => setNewCountry({ ...newCountry, country: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#76605F] block mb-1">Code</label>
                <input
                  placeholder="US, AE"
                  className={`${compactInputCls} uppercase`}
                  value={newCountry.countryCode}
                  onChange={(e) => setNewCountry({ ...newCountry, countryCode: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#76605F] block mb-1">Charge (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="1500"
                  className={compactInputCls}
                  value={newCountry.shippingCharge}
                  onChange={(e) => setNewCountry({ ...newCountry, shippingCharge: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#76605F] block mb-1">Free Above (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Optional"
                  className={compactInputCls}
                  value={newCountry.freeShippingAbove}
                  onChange={(e) => setNewCountry({ ...newCountry, freeShippingAbove: e.target.value })}
                />
              </div>
              <button
                type="button"
                onClick={addCountryRule}
                disabled={!newCountry.country.trim()}
                className="btn-olive text-xs py-2 px-3 disabled:opacity-45"
              >
                <Plus size={14} /> Add Country
              </button>
            </div>

            {form.internationalShipping.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs min-w-[540px]">
                  <thead>
                    <tr className="text-left text-[#76605F] border-b border-[#E3D4D9]">
                      <th className="py-2 pr-2 font-semibold">Country</th>
                      <th className="py-2 px-2 font-semibold">Code</th>
                      <th className="py-2 px-2 font-semibold">Deliver</th>
                      <th className="py-2 px-2 font-semibold">Charge (₹)</th>
                      <th className="py-2 px-2 font-semibold">Free Above (₹)</th>
                      <th className="py-2 pl-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {form.internationalShipping.map((r, idx) => (
                      <tr key={r.country} className="border-b border-[#EDE2E6]" style={{ opacity: r.enabled === false ? 0.55 : 1 }}>
                        <td className="py-2 pr-2 font-medium text-[#3A2A24] whitespace-nowrap">{r.country}</td>
                        <td className="py-2 px-2 uppercase text-[#76605F]">{r.countryCode || '-'}</td>
                        <td className="py-2 px-2">
                          <input
                            type="checkbox"
                            checked={r.enabled !== false}
                            onChange={(e) => updateCountryRule(idx, { enabled: e.target.checked })}
                            style={{ accentColor: '#7D8669' }}
                          />
                        </td>
                        <td className="py-2 px-2">
                          <input
                            type="number"
                            min="0"
                            disabled={r.enabled === false}
                            className="w-24 rounded-lg border border-[#E3D4D9] bg-white px-2 py-1 text-xs"
                            value={r.shippingCharge ?? ''}
                            onChange={(e) => updateCountryRule(idx, { shippingCharge: Math.max(0, Number(e.target.value) || 0) })}
                          />
                        </td>
                        <td className="py-2 px-2">
                          <input
                            type="number"
                            min="0"
                            placeholder="None"
                            disabled={r.enabled === false}
                            className="w-24 rounded-lg border border-[#E3D4D9] bg-white px-2 py-1 text-xs"
                            value={r.freeShippingAbove ?? ''}
                            onChange={(e) => updateCountryRule(idx, { freeShippingAbove: numOrNull(e.target.value) })}
                          />
                        </td>
                        <td className="py-2 pl-2">
                          <button type="button" onClick={() => removeCountryRule(idx)} className="text-[#9A564E] p-1 hover:bg-[#F9E6E4] rounded-lg">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════ TAB 3: WHOLESALE ═══════════════ */}
      {activeTab === 'wholesale' && (
        <div className={sectionCardCls}>
          <SectionHeader
            icon={Percent}
            title="Wholesale / Bulk Discounts"
            description="Automatically reward customers who order larger quantities."
            right={
              <Toggle
                checked={form.wholesaleDiscountsEnabled}
                onChange={(val) => setField('wholesaleDiscountsEnabled', val)}
                label="Enabled"
              />
            }
          />

          <div className="p-3.5 rounded-xl border border-dashed border-[#D59E96] bg-[#ECE0EC]/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
            <div>
              <label className="text-[11px] font-medium text-[#76605F] block mb-1">Min Pcs *</label>
              <input type="number" min="1" placeholder="5" className={compactInputCls} value={newTier.minQty} onChange={(e) => setNewTier({ ...newTier, minQty: e.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#76605F] block mb-1">Max Pcs</label>
              <input type="number" min="1" placeholder="Optional" className={compactInputCls} value={newTier.maxQty} onChange={(e) => setNewTier({ ...newTier, maxQty: e.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#76605F] block mb-1">Type</label>
              <select className={compactInputCls} value={newTier.discountType} onChange={(e) => setNewTier({ ...newTier, discountType: e.target.value })}>
                <option value="percentage">Percent (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#76605F] block mb-1">Value *</label>
              <input type="number" min="1" placeholder="10" className={compactInputCls} value={newTier.discountValue} onChange={(e) => setNewTier({ ...newTier, discountValue: e.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#76605F] block mb-1">Label</label>
              <input placeholder="10% off 5+" className={compactInputCls} value={newTier.description} onChange={(e) => setNewTier({ ...newTier, description: e.target.value })} />
            </div>
            <button
              type="button"
              onClick={addWholesaleTier}
              disabled={!newTier.minQty || !newTier.discountValue}
              className="btn-olive text-xs py-2 px-3 disabled:opacity-45"
            >
              <Plus size={14} /> Add Tier
            </button>
          </div>

          {form.wholesaleTiers.length === 0 ? (
            <div className="text-center py-8 rounded-xl border border-dashed border-[#E3D4D9] bg-[#F5ECF5]/40">
              <p className="text-xs text-[#76605F]">No wholesale discount tiers yet. Add one above to reward bulk buyers.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[540px]">
                <thead>
                  <tr className="text-left text-[#76605F] border-b border-[#E3D4D9]">
                    <th className="py-2 pr-2 font-semibold">Min Qty</th>
                    <th className="py-2 px-2 font-semibold">Max Qty</th>
                    <th className="py-2 px-2 font-semibold">Type</th>
                    <th className="py-2 px-2 font-semibold">Discount</th>
                    <th className="py-2 px-2 font-semibold">Description</th>
                    <th className="py-2 pl-2" />
                  </tr>
                </thead>
                <tbody>
                  {form.wholesaleTiers.map((t, idx) => (
                    <tr key={idx} className="border-b border-[#EDE2E6]">
                      <td className="py-2 pr-2">
                        <input type="number" min="1" className="w-20 rounded-lg border border-[#E3D4D9] bg-white px-2 py-1 text-xs" value={t.minQty} onChange={(e) => updateWholesaleTier(idx, { minQty: Math.max(1, Number(e.target.value) || 1) })} />
                      </td>
                      <td className="py-2 px-2">
                        <input type="number" min="1" placeholder="Unlimited" className="w-20 rounded-lg border border-[#E3D4D9] bg-white px-2 py-1 text-xs" value={t.maxQty ?? ''} onChange={(e) => updateWholesaleTier(idx, { maxQty: numOrNull(e.target.value) })} />
                      </td>
                      <td className="py-2 px-2">
                        <select className="rounded-lg border border-[#E3D4D9] bg-white px-2 py-1 text-xs" value={t.discountType} onChange={(e) => updateWholesaleTier(idx, { discountType: e.target.value })}>
                          <option value="percentage">Percent (%)</option>
                          <option value="fixed">Fixed (₹)</option>
                        </select>
                      </td>
                      <td className="py-2 px-2">
                        <input type="number" min="1" className="w-20 rounded-lg border border-[#E3D4D9] bg-white px-2 py-1 text-xs" value={t.discountValue} onChange={(e) => updateWholesaleTier(idx, { discountValue: Math.max(1, Number(e.target.value) || 0) })} />
                      </td>
                      <td className="py-2 px-2">
                        <input className="w-full min-w-[140px] rounded-lg border border-[#E3D4D9] bg-white px-2 py-1 text-xs" value={t.description || ''} onChange={(e) => updateWholesaleTier(idx, { description: e.target.value })} />
                      </td>
                      <td className="py-2 pl-2">
                        <button type="button" onClick={() => removeWholesaleTier(idx)} className="text-[#9A564E] p-1 hover:bg-[#F9E6E4] rounded-lg">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════ TAB 4: FOOTER & LINKS ═══════════════ */}
      {activeTab === 'footer' && (
        <div className="space-y-5">
          <div className={sectionCardCls}>
            <SectionHeader
              icon={PanelBottom}
              title="Footer Text & Column Headings"
              description="Everything displayed in the storefront footer is controlled right here."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Footer Brand Description</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  placeholder="Short description below the logo in the footer"
                  value={form.footerDescription || ''}
                  onChange={(e) => setField('footerDescription', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Copyright Text (optional)</label>
                <input
                  className={inputCls}
                  placeholder="Leave blank for © Year Store Name. All rights reserved."
                  value={form.footerCopyright || ''}
                  onChange={(e) => setField('footerCopyright', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {[
                ['footerCategoriesTitle', 'Categories Heading', 'Shop'],
                ['footerExploreTitle', 'Explore Heading', 'Explore'],
                ['footerSupportTitle', 'Support Heading', 'Customer Care'],
                ['footerContactTitle', 'Contact Heading', 'Visit & Contact'],
              ].map(([key, lbl, fallback]) => (
                <div key={key}>
                  <label className={labelCls}>{lbl}</label>
                  <input
                    className={inputCls}
                    value={form[key] ?? fallback}
                    onChange={(e) => setField(key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          {[
            ['footerExploreLinks', 'Explore Links', 'e.g. Home, All Products, About'],
            ['footerSupportLinks', 'Customer Care Links', 'e.g. Track Order, Contact, Bulk Enquiry'],
          ].map(([field, title, hint]) => (
            <div key={field} className={sectionCardCls}>
              <SectionHeader
                title={title}
                description={hint}
                right={
                  <button
                    type="button"
                    onClick={() => addFooterLink(field)}
                    className="btn-olive text-xs px-4 py-2 shrink-0"
                  >
                    <Plus size={14} /> Add Link
                  </button>
                }
              />
              {(form[field] || []).length === 0 ? (
                <p className="text-xs text-[#76605F] py-3 text-center rounded-xl border border-dashed border-[#E3D4D9]">
                  No links added yet. Click &ldquo;Add Link&rdquo; above.
                </p>
              ) : (
                <div className="space-y-2">
                  {(form[field] || []).map((link, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        className={`col-span-5 ${compactInputCls}`}
                        placeholder="Label"
                        value={link.label || ''}
                        onChange={(e) => updateFooterLink(field, idx, { label: e.target.value })}
                      />
                      <input
                        className={`col-span-6 ${compactInputCls}`}
                        placeholder="URL (e.g. /products)"
                        value={link.href || ''}
                        onChange={(e) => updateFooterLink(field, idx, { href: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() => removeFooterLink(field, idx)}
                        className="col-span-1 flex justify-center text-[#9A564E] p-1.5 hover:bg-[#F9E6E4] rounded-lg"
                        title="Remove link"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ═══════════════ TAB 5: YOUTUBE LIVE ═══════════════ */}
      {activeTab === 'live' && (
        <div className={sectionCardCls}>
          <SectionHeader
            icon={Video}
            title="YouTube Live Streams"
            description="Paste YouTube live / replay URLs. Leave blank to hide that slot on your storefront."
          />
          <div className="space-y-3">
            {LIVE_DAYS.map(([day, label]) => {
              const url = form.liveStreams[day].url;
              const invalid = url.trim() && !getYouTubeId(url);
              const valid = url.trim() && !invalid;
              return (
                <div
                  key={day}
                  className="p-4 rounded-xl border border-[#E3D4D9] bg-[#F5ECF5]/50 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-semibold text-[#3A2A24]">{label}</label>
                    {valid && (
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#E6E9DF] text-[#5F684D]">
                        Valid link
                      </span>
                    )}
                    {invalid && (
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F9E6E4] text-[#9A564E]">
                        Invalid URL
                      </span>
                    )}
                  </div>
                  <input
                    className={inputCls}
                    placeholder="Title (optional), e.g. Festive Collection Live – 8 PM"
                    value={form.liveStreams[day].title}
                    onChange={(e) => updateLive(day, { title: e.target.value })}
                  />
                  <input
                    className={inputCls}
                    style={{ borderColor: invalid ? '#DC2626' : undefined }}
                    placeholder="https://www.youtube.com/live/XXXXXXXXXXX"
                    value={url}
                    onChange={(e) => updateLive(day, { url: e.target.value })}
                  />
                  {invalid && <p className="text-xs text-[#DC2626]">Please paste a valid YouTube link.</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═══════════════ TAB 6: SEO ═══════════════ */}
      {activeTab === 'seo' && (
        <div className={sectionCardCls}>
          <SectionHeader
            icon={Search}
            title="Search Engine Optimization (SEO)"
            description="Control how Stitch & Fold appears in Google search results and link previews."
          />
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <label className={labelCls}>SEO Title</label>
                <span className="text-[11px] text-[#76605F]">{(form.seoTitle || '').length} / 60</span>
              </div>
              <input
                className={inputCls}
                placeholder="Stitch & Fold | Thoughtfully Crafted Fashion Boutique"
                value={form.seoTitle || ''}
                onChange={(e) => setField('seoTitle', e.target.value)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className={labelCls}>SEO Description</label>
                <span className="text-[11px] text-[#76605F]">{(form.seoDescription || '').length} / 160</span>
              </div>
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Discover handcrafted fashion, carefully selected fabrics, and timeless boutique designs."
                value={form.seoDescription || ''}
                onChange={(e) => setField('seoDescription', e.target.value)}
              />
            </div>

            {/* Live Google Preview */}
            <div className="p-4 rounded-xl border border-[#E3D4D9] bg-white space-y-1">
              <p className="text-[10px] uppercase tracking-wider text-[#76605F] font-semibold mb-1.5">
                Search Preview
              </p>
              <p className="text-[15px] font-medium text-[#1A0DAB] leading-snug">
                {form.seoTitle || 'Stitch & Fold | Thoughtfully Crafted Fashion Boutique'}
              </p>
              <p className="text-[11px] text-[#006621]">https://stitchndfold.com</p>
              <p className="text-xs text-[#545454] leading-relaxed">
                {form.seoDescription || 'Discover handcrafted fashion, carefully selected fabrics, and timeless boutique designs at Stitch & Fold.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Bottom Save Bar (Mobile-friendly) ── */}
      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="btn-stitched w-full sm:w-auto px-7 py-3 text-sm font-semibold disabled:opacity-60"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          <span>{saving ? 'Saving Settings…' : 'Save Settings'}</span>
        </button>
      </div>
    </form>
  );
}
