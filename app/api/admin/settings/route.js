// app/api/admin/settings/route.js  (FULL FILE)
export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { requireAdmin } from '@/lib/apiAuth';
import { calculateShipping } from '@/lib/shipping';
import { computeCartWeight } from '@/lib/cartWeight';
import { getYouTubeId } from '@/lib/youtube';

const numOrNull = (v) =>
  v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v);

// Cleans the state rules coming from the admin form: trims names, drops
// blanks, de-duplicates (last one wins), converts empty inputs to null.
function sanitizeStateShipping(list) {
  if (!Array.isArray(list)) return [];
  const map = new Map();
  for (const r of list) {
    const state = String(r?.state || '').trim();
    if (!state) continue;
    map.set(state.toLowerCase(), {
      state,
      enabled: r.enabled !== false,
      pricePerKg: numOrNull(r.pricePerKg),
      defaultShippingCharge: numOrNull(r.defaultShippingCharge),
      freeShippingAbove: numOrNull(r.freeShippingAbove)
    });
  }
  return [...map.values()];
}

function sanitizeInternationalShipping(list) {
  if (!Array.isArray(list)) return [];
  const map = new Map();
  for (const r of list) {
    const country = String(r?.country || '').trim();
    if (!country) continue;
    map.set(country.toLowerCase(), {
      country,
      countryCode: String(r?.countryCode || '').trim().toUpperCase(),
      shippingCharge: Math.max(0, Number(r?.shippingCharge) || 0),
      freeShippingAbove: numOrNull(r?.freeShippingAbove),
      enabled: r.enabled !== false
    });
  }
  return [...map.values()];
}

function sanitizeWholesaleTiers(list) {
  if (!Array.isArray(list)) return [];
  const result = [];
  for (const t of list) {
    const minQty = Math.max(1, Number(t?.minQty) || 0);
    const maxQty = numOrNull(t?.maxQty);
    const discountType = t?.discountType === 'fixed' ? 'fixed' : 'percentage';
    const discountValue = Math.max(0, Number(t?.discountValue) || 0);
    const description = String(t?.description || '').trim();
    if (minQty > 0 && discountValue > 0) {
      result.push({
        minQty,
        maxQty: maxQty && maxQty >= minQty ? maxQty : null,
        discountType,
        discountValue,
        description
      });
    }
  }
  return result.sort((a, b) => a.minQty - b.minQty);
}

const DEFAULT_DELIVERY_OPTIONS = [
  { id: 'normal', label: 'Normal Delivery', eta: '7 days', extraCharge: 0, enabled: true, isDefault: true },
  { id: 'quick', label: 'Quick Delivery', eta: '1–3 days', extraCharge: 99, enabled: true, isDefault: false }
];

function sanitizeDeliveryOptions(list) {
  if (!Array.isArray(list)) return DEFAULT_DELIVERY_OPTIONS;
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const label = String(item?.label || '').trim();
    if (!label) continue;
    const rawId = String(item?.id || label)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const id = rawId || `option-${out.length + 1}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      label,
      eta: String(item?.eta || '').trim(),
      extraCharge: Math.max(0, Number(item?.extraCharge) || 0),
      enabled: item?.enabled !== false,
      isDefault: Boolean(item?.isDefault)
    });
  }
  if (out.length === 0) return DEFAULT_DELIVERY_OPTIONS;
  // Ensure exactly one enabled option is marked default.
  const enabled = out.filter((o) => o.enabled);
  if (enabled.length > 0 && !enabled.some((o) => o.isDefault)) {
    enabled[0].isDefault = true;
  }
  let defaultSeen = false;
  for (const o of out) {
    if (o.isDefault && o.enabled && !defaultSeen) {
      defaultSeen = true;
    } else {
      o.isDefault = false;
    }
  }
  return out;
}

const DEFAULT_DELIVERY_PARTNERS = {
  tamilNaduPartner: 'ST Courier',
  tamilNaduTrackingUrl: 'https://stcourier.com/track/shipment?awb={awb}',
  otherStatesPartner: 'Delhivery B2B',
  otherStatesTrackingUrl: 'https://www.delhivery.com/track/package/{awb}',
  otherStatesDocsUrl: 'https://one.delhivery.com/developer-portal/documents/b2b/',
  internationalPartner: 'International Courier'
};

function sanitizeDeliveryPartners(obj) {
  const src = obj && typeof obj === 'object' ? obj : {};
  return {
    tamilNaduPartner: String(src.tamilNaduPartner || DEFAULT_DELIVERY_PARTNERS.tamilNaduPartner).trim(),
    tamilNaduTrackingUrl: String(src.tamilNaduTrackingUrl ?? DEFAULT_DELIVERY_PARTNERS.tamilNaduTrackingUrl).trim(),
    otherStatesPartner: String(src.otherStatesPartner || DEFAULT_DELIVERY_PARTNERS.otherStatesPartner).trim(),
    otherStatesTrackingUrl: String(src.otherStatesTrackingUrl ?? DEFAULT_DELIVERY_PARTNERS.otherStatesTrackingUrl).trim(),
    otherStatesDocsUrl: String(src.otherStatesDocsUrl ?? DEFAULT_DELIVERY_PARTNERS.otherStatesDocsUrl).trim(),
    internationalPartner: String(src.internationalPartner || DEFAULT_DELIVERY_PARTNERS.internationalPartner).trim()
  };
}

// Cleans the YouTube live links: trims, caps title length, and blanks any
// URL that isn't a valid YouTube link.
function sanitizeLiveStreams(ls) {
  const out = {};
  for (const day of ['yesterday', 'today', 'tomorrow']) {
    const url = String(ls?.[day]?.url || '').trim();
    out[day] = {
      title: String(ls?.[day]?.title || '').trim().slice(0, 120),
      url: getYouTubeId(url) ? url : ''
    };
  }
  return out;
}

export async function GET() {
  await dbConnect();
  let settings = await Settings.findOne({ key: 'global' }).lean();
  if (!settings) {
    const created = await Settings.create({ key: 'global' });
    settings = created.toObject();
  }
  if (!Array.isArray(settings.deliveryOptions) || settings.deliveryOptions.length === 0) {
    settings.deliveryOptions = DEFAULT_DELIVERY_OPTIONS;
  }
  settings.deliveryPartners = sanitizeDeliveryPartners(settings.deliveryPartners);
  return NextResponse.json({ settings });
}

export const PUT = requireAdmin(async (req) => {
  await dbConnect();
  const body = await req.json();
  if ('stateShipping' in body) body.stateShipping = sanitizeStateShipping(body.stateShipping);
  if ('internationalShipping' in body) body.internationalShipping = sanitizeInternationalShipping(body.internationalShipping);
  if ('wholesaleTiers' in body) body.wholesaleTiers = sanitizeWholesaleTiers(body.wholesaleTiers);
  if ('deliveryOptions' in body) body.deliveryOptions = sanitizeDeliveryOptions(body.deliveryOptions);
  if ('deliveryPartners' in body) body.deliveryPartners = sanitizeDeliveryPartners(body.deliveryPartners);
  if ('liveStreams' in body) body.liveStreams = sanitizeLiveStreams(body.liveStreams);
  const settings = await Settings.findOneAndUpdate({ key: 'global' }, body, { new: true, upsert: true });
  revalidatePath('/'); // homepage uses ISR (600s), so refresh it right away
  return NextResponse.json({ settings });
});

// POST /api/admin/settings — used by checkout to calculate shipping.
// Body: { subtotal, totalQty, state, items }
//   subtotal — cart subtotal in ₹ (after discount), for the free-shipping threshold.
//   totalQty — total physical pieces in the cart (used only when `items` is not sent).
//   state    — customer's delivery state: state-wise rates / blocking / per-product free shipping.
//   items    — cart lines; weight is computed server-side from product/combo weights.
//              Products with free shipping (for this state) are left out of the weight.
export async function POST(req) {
  try {
    const { subtotal, totalQty, state, country = 'India', items } = await req.json();

    await dbConnect();
    const settings = await Settings.findOne({ key: 'global' }).lean();
    if (!settings) {
      return NextResponse.json({ error: 'Settings not configured' }, { status: 500 });
    }

    let totalWeightGrams = 0;
    let shippablePieces = Number(totalQty) || 0;
    let allItemsFree = false;

    if (Array.isArray(items) && items.length) {
      const result = await computeCartWeight(items, Number(settings.weightPerPiece) || 0, state);
      totalWeightGrams = result.totalGrams;
      shippablePieces = result.totalPieces; // paid pieces only
      allItemsFree = result.allFree;
    }

    return NextResponse.json(
      calculateShipping(settings, {
        subtotal,
        totalQty: shippablePieces,
        totalWeightGrams,
        state,
        country,
        allItemsFree
      })
    );
  } catch (err) {
    console.error('Shipping calculate error:', err);
    return NextResponse.json({ error: 'Could not calculate shipping' }, { status: 500 });
  }
}