import mongoose from 'mongoose';

// Delivery speed option shown at checkout (managed in /admin/settings).
const DeliveryOptionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    eta: { type: String, default: '', trim: true },
    extraCharge: { type: Number, default: 0, min: 0 },
    enabled: { type: Boolean, default: true },
    isDefault: { type: Boolean, default: false }
  },
  { _id: false }
);

// Per-state shipping override. A field left null means "use the global value".
const StateShippingSchema = new mongoose.Schema(
  {
    state: { type: String, required: true },
    enabled: { type: Boolean, default: true }, // false = we don't deliver here
    pricePerKg: { type: Number, default: null },
    defaultShippingCharge: { type: Number, default: null },
    freeShippingAbove: { type: Number, default: null }
  },
  { _id: false }
);

// Destination country for international shipping.
const InternationalShippingRuleSchema = new mongoose.Schema(
  {
    country: { type: String, required: true },
    countryCode: { type: String, default: '' },
    shippingCharge: { type: Number, required: true, min: 0 },
    freeShippingAbove: { type: Number, default: null, min: 0 },
    enabled: { type: Boolean, default: true }
  },
  { _id: false }
);

// Quantity-based wholesale discount tiers.
const WholesaleTierSchema = new mongoose.Schema(
  {
    minQty: { type: Number, required: true, min: 1 },
    maxQty: { type: Number, default: null },
    discountType: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
    discountValue: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' }
  },
  { _id: false }
);

// One YouTube live / video slot (Yesterday, Today or Tomorrow).
const LiveSlotSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    url: { type: String, default: '' } // any YouTube link; parsed by lib/youtube.js
  },
  { _id: false }
);

const LiveStreamsSchema = new mongoose.Schema(
  {
    yesterday: { type: LiveSlotSchema, default: () => ({}) },
    today: { type: LiveSlotSchema, default: () => ({}) },
    tomorrow: { type: LiveSlotSchema, default: () => ({}) }
  },
  { _id: false }
);

// One editable footer navigation link managed in /admin/settings.
const FooterLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const SettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    storeName: { type: String },
    tagline: { type: String },
    logo: { type: String },
    email: { type: String },
    phone: { type: String },
    whatsapp: { type: String },
    instagram: { type: String },
    address: { type: String },

    // Editable footer content & links (managed from /admin/settings)
    footerDescription: { type: String },
    footerCategoriesTitle: { type: String, default: 'Shop' },
    footerExploreTitle: { type: String, default: 'Explore' },
    footerSupportTitle: { type: String, default: 'Customer Care' },
    footerContactTitle: { type: String, default: 'Visit & Contact' },
    footerExploreLinks: { type: [FooterLinkSchema], default: [] },
    footerSupportLinks: { type: [FooterLinkSchema], default: [] },
    footerCopyright: { type: String },
    footerCreditText: { type: String },
    footerCreditUrl: { type: String },

    // Weight-based shipping. See lib/shipping.js, the only place this is calculated.
    // `shippingFee` is legacy and no longer read by the shipping calculator.
    shippingFee: { type: Number, default: 0 },
    weightPerPiece: { type: Number, default: 0 }, // grams, per single piece
    pricePerKg: { type: Number, default: 0 }, // ₹ per kg (rounded up)

    // Flat fallback when weight-based shipping can't be computed.
    defaultShippingCharge: { type: Number, default: 0 },

    // Subtotal (₹) at or above which shipping is free. 0 = disabled.
    freeShippingAbove: { type: Number, default: 0 },

    // Delivery speed options (Normal Delivery, Quick Delivery, etc.) managed in /admin/settings.
    deliveryOptions: {
      type: [DeliveryOptionSchema],
      default: () => [
        { id: 'normal', label: 'Normal Delivery', eta: '7 days', extraCharge: 0, enabled: true, isDefault: true },
        { id: 'quick', label: 'Quick Delivery', eta: '1–3 days', extraCharge: 99, enabled: true, isDefault: false }
      ]
    },

    // Regional delivery partner rules managed in /admin/settings -> Delivery & Shipping.
    deliveryPartners: {
      tamilNaduPartner: { type: String, default: 'ST Courier', trim: true },
      tamilNaduTrackingUrl: { type: String, default: 'https://stcourier.com/track/shipment?awb={awb}', trim: true },
      otherStatesPartner: { type: String, default: 'Delhivery B2B', trim: true },
      otherStatesTrackingUrl: { type: String, default: 'https://www.delhivery.com/track/package/{awb}', trim: true },
      otherStatesDocsUrl: { type: String, default: 'https://one.delhivery.com/developer-portal/documents/b2b/', trim: true },
      internationalPartner: { type: String, default: 'International Courier', trim: true }
    },

    // State-wise overrides plus a per-state "deliverable" switch.
    stateShipping: { type: [StateShippingSchema], default: [] },

    // International shipping configuration
    internationalShippingEnabled: { type: Boolean, default: false },
    internationalShipping: { type: [InternationalShippingRuleSchema], default: [] },
    internationalPaymentEnabled: { type: Boolean, default: true },

    // Wholesale / bulk purchase discounts
    wholesaleDiscountsEnabled: { type: Boolean, default: false },
    wholesaleTiers: { type: [WholesaleTierSchema], default: [] },

    // YouTube live links shown on the homepage.
    liveStreams: { type: LiveStreamsSchema, default: () => ({}) },

    seoTitle: { type: String },
    seoDescription: { type: String }
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.Settings) {
  delete mongoose.models.Settings;
}

export default mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);