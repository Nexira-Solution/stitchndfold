// Official Delhivery B2B API client helper.
// Docs: https://one.delhivery.com/developer-portal/documents/b2b/
//
// Required env variables (optional — manual AWB/tracking works without them):
//   DELHIVERY_B2B_BASE_URL   (default: https://btob.api.delhivery.com)
//   DELHIVERY_B2B_TOKEN      (Bearer token), OR
//   DELHIVERY_B2B_USERNAME + DELHIVERY_B2B_PASSWORD (auto-login via POST /ums/login/)
//   DELHIVERY_B2B_PICKUP     (optional pickup location name)

const DEFAULT_BASE_URL = 'https://btob.api.delhivery.com';

export function getDelhiveryConfig() {
  const baseUrl = String(process.env.DELHIVERY_B2B_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const token = String(process.env.DELHIVERY_B2B_TOKEN || '').trim();
  const username = String(process.env.DELHIVERY_B2B_USERNAME || '').trim();
  const password = String(process.env.DELHIVERY_B2B_PASSWORD || '').trim();
  const pickupLocation = String(process.env.DELHIVERY_B2B_PICKUP || 'Stitch & Fold').trim();

  const configured = Boolean(token || (username && password));
  return { baseUrl, token, username, password, pickupLocation, configured };
}

export async function getDelhiveryBearerToken() {
  const cfg = getDelhiveryConfig();
  if (cfg.token) return cfg.token;
  if (!cfg.username || !cfg.password) {
    throw new Error(
      'Delhivery B2B credentials are not configured. Set DELHIVERY_B2B_TOKEN (or DELHIVERY_B2B_USERNAME & DELHIVERY_B2B_PASSWORD) in .env.'
    );
  }

  const res = await fetch(`${cfg.baseUrl}/ums/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: cfg.username, password: cfg.password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Delhivery login failed (${res.status})`);
  }
  const jwt = data?.data?.jwt || data?.token || data?.jwt;
  if (!jwt) {
    throw new Error('Delhivery login succeeded but no bearer token was returned.');
  }
  return jwt;
}

export async function createDelhiveryB2BManifest(order) {
  const cfg = getDelhiveryConfig();
  if (!cfg.configured) {
    throw new Error(
      'Delhivery B2B API is not configured yet. Add DELHIVERY_B2B_TOKEN (or username/password) in .env, or enter the AWB manually.'
    );
  }

  const token = await getDelhiveryBearerToken();
  const totalQty = (order.items || []).reduce((sum, i) => sum + (Number(i.qty) || 0), 0) || 1;
  const weightGrams = Math.max(250, totalQty * 200);

  const payload = {
    pickup_location: cfg.pickupLocation,
    order_id: order.orderNumber,
    payment_mode: order.paymentMethod === 'cod' ? 'COD' : 'Prepaid',
    cod_amount: order.paymentMethod === 'cod' ? Number(order.total) || 0 : 0,
    invoice_amount: Number(order.total) || 0,
    weight_grams: weightGrams,
    box_count: 1,
    consignee: {
      name: order.customer?.name || '',
      phone: order.customer?.phone || '',
      email: order.customer?.email || '',
      address: [order.shippingAddress?.line1, order.shippingAddress?.line2].filter(Boolean).join(', '),
      city: order.shippingAddress?.city || '',
      state: order.shippingAddress?.state || '',
      pincode: order.shippingAddress?.pincode || '',
      country: order.shippingAddress?.country || 'India',
    },
    items: (order.items || []).map((i) => ({
      name: i.name,
      sku: i.sku || '',
      qty: Number(i.qty) || 1,
      price: Number(i.price) || 0,
    })),
  };

  const res = await fetch(`${cfg.baseUrl}/v2/manifest`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Delhivery B2B manifest failed (${res.status})`);
  }

  const awbNumber = String(data?.waybill || data?.lrnum || data?.data?.lrnum || data?.data?.waybill || '').trim();
  const trackingUrl = awbNumber ? `https://www.delhivery.com/track/package/${encodeURIComponent(awbNumber)}` : '';

  return { awbNumber, trackingUrl, raw: data };
}
