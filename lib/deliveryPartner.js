// Single source of truth for regional delivery partner routing.
// Values come from MongoDB Settings (`deliveryPartners`), editable in /admin/settings -> Delivery & Shipping.
// Falls back to ST Courier (Tamil Nadu) and Delhivery B2B (Other Indian states) when not customized.

export const DELHIVERY_B2B_DOCS_URL = 'https://one.delhivery.com/developer-portal/documents/b2b/';

export const DEFAULT_DELIVERY_PARTNERS = {
  tamilNaduPartner: 'ST Courier',
  tamilNaduTrackingUrl: 'https://stcourier.com/track/shipment?awb={awb}',
  otherStatesPartner: 'Delhivery B2B',
  otherStatesTrackingUrl: 'https://www.delhivery.com/track/package/{awb}',
  otherStatesDocsUrl: DELHIVERY_B2B_DOCS_URL,
  internationalPartner: 'International Courier',
};

export function getDeliveryPartnerConfig(settings) {
  const cfg = settings?.deliveryPartners || {};
  return {
    tamilNaduPartner: String(cfg.tamilNaduPartner || DEFAULT_DELIVERY_PARTNERS.tamilNaduPartner).trim(),
    tamilNaduTrackingUrl: String(cfg.tamilNaduTrackingUrl ?? DEFAULT_DELIVERY_PARTNERS.tamilNaduTrackingUrl).trim(),
    otherStatesPartner: String(cfg.otherStatesPartner || DEFAULT_DELIVERY_PARTNERS.otherStatesPartner).trim(),
    otherStatesTrackingUrl: String(cfg.otherStatesTrackingUrl ?? DEFAULT_DELIVERY_PARTNERS.otherStatesTrackingUrl).trim(),
    otherStatesDocsUrl: String(cfg.otherStatesDocsUrl ?? DEFAULT_DELIVERY_PARTNERS.otherStatesDocsUrl).trim(),
    internationalPartner: String(cfg.internationalPartner || DEFAULT_DELIVERY_PARTNERS.internationalPartner).trim(),
  };
}

export function isTamilNaduState(state) {
  const s = String(state || '').trim().toLowerCase();
  return s === 'tamil nadu' || s === 'tamilnadu' || s === 'tn';
}

export function resolveDeliveryPartner(state = '', country = 'India', settings = null) {
  const cfg = getDeliveryPartnerConfig(settings);
  const c = String(country || 'India').trim().toLowerCase();
  if (c && c !== 'india' && c !== 'in') {
    return {
      partner: cfg.internationalPartner,
      code: 'international',
      region: 'International',
      isTamilNadu: false,
      isDelhivery: /delhivery/i.test(cfg.internationalPartner),
      trackingUrlTemplate: '',
      portalUrl: '',
    };
  }
  if (!String(state || '').trim()) {
    return null;
  }
  if (isTamilNaduState(state)) {
    return {
      partner: cfg.tamilNaduPartner,
      code: cfg.tamilNaduPartner.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      region: 'Tamil Nadu',
      isTamilNadu: true,
      isDelhivery: /delhivery/i.test(cfg.tamilNaduPartner),
      trackingUrlTemplate: cfg.tamilNaduTrackingUrl,
      portalUrl: cfg.tamilNaduTrackingUrl.replace(/\?.*$/, ''),
    };
  }
  return {
    partner: cfg.otherStatesPartner,
    code: cfg.otherStatesPartner.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    region: 'Other States',
    isTamilNadu: false,
    isDelhivery: /delhivery/i.test(cfg.otherStatesPartner),
    trackingUrlTemplate: cfg.otherStatesTrackingUrl,
    portalUrl: cfg.otherStatesDocsUrl || DELHIVERY_B2B_DOCS_URL,
  };
}
