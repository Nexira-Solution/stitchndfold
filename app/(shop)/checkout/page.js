'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import toast from 'react-hot-toast';
import { ShieldCheck, Truck, Tag, Lock, Zap } from 'lucide-react';
import { useCart, cartKey } from '@/components/CartContext';
import { BotanicalSprig } from '@/components/Decor';
import { formatINR } from '@/lib/utils';
import { INDIAN_STATES } from '@/lib/indianStates';

const INK = '#3A2A24';
const INK_SOFT = '#76605F';
const ACCENT = '#B86F66';
const OLIVE = '#7D8669';
const WASH = '#ECE0EC';
const LINE = '#E3D4D9';
const SURFACE = '#FCF9FC';
const RUST = '#9A564E';
const RUST_WASH = '#F9E6E4';

const inputClass =
  'w-full text-sm outline-none transition-all px-4 py-2.5 rounded-xl border bg-[#F5ECF5] text-[#3A2A24] placeholder:text-[#76605F]/65 focus:border-[#B86F66] focus:bg-white';

// ---------- Validation (100% preserved) ----------
function getValidators(isInternational) {
  return {
    name: (v) => {
      const s = String(v || '').trim();
      if (!s) return 'Full name is required';
      if (s.length < 3) return 'Enter your full name';
      if (!/^[A-Za-z][A-Za-z .'-]*$/.test(s)) return 'Name can only contain letters';
      return '';
    },
    phone: (v) => {
      if (!v) return 'Phone number is required';
      const digits = String(v).replace(/\D/g, '');
      if (isInternational) {
        if (digits.length < 7) return 'Enter a valid phone number (at least 7 digits)';
        return '';
      }
      if (!/^\d+$/.test(v)) return 'Digits only';
      if (v.length !== 10) return 'Phone number must be exactly 10 digits';
      if (!/^[6-9]/.test(v)) return 'Enter a valid Indian mobile number (starts with 6–9)';
      if (/^(\d)\1{9}$/.test(v)) return 'Enter a valid phone number';
      return '';
    },
    email: (v) => {
      if (!v || !v.trim()) return '';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address';
    },
    line1: (v) => {
      const s = String(v || '').trim();
      if (!s) return 'Address is required';
      if (s.length < 5) return 'Address is too short';
      if (!/[A-Za-z0-9]/.test(s)) return 'Enter a valid address';
      return '';
    },
    city: (v) => {
      const s = String(v || '').trim();
      if (!s) return 'City is required';
      if (s.length < 2) return 'Enter a valid city';
      return '';
    },
    state: (v) => {
      const s = String(v || '').trim();
      if (!s) return isInternational ? 'State / Province is required' : 'Select your state';
      if (!isInternational && !INDIAN_STATES.includes(s)) return 'Select a valid Indian state';
      return '';
    },
    pincode: (v) => {
      if (!v || !String(v).trim()) return isInternational ? 'Postal code is required' : 'Pincode is required';
      if (!isInternational) {
        if (!/^[1-9]\d{5}$/.test(String(v))) return 'Pincode must be exactly 6 digits';
      }
      return '';
    },
    country: (v) => (v ? '' : 'Select your country'),
  };
}

function cleanPhone(raw, isInternational) {
  if (isInternational) {
    return raw.replace(/[^\d+ -]/g, '').slice(0, 18);
  }
  let d = raw.replace(/\D/g, '');
  if (d.length > 10 && d.startsWith('91')) d = d.slice(2);
  if (d.length > 10 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

function BoutiqueInput({ label, placeholder, type = 'text', value, onChange, onBlur, autoComplete, inputMode, maxLength, error }) {
  return (
    <div>
      {label && (
        <label className="text-[11px] font-medium uppercase tracking-wider block mb-1.5 text-[#76605F]">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        className={inputClass}
        style={{ borderColor: error ? RUST : LINE }}
      />
      {error && <p className="text-[11px] mt-1 pl-1" style={{ color: RUST }}>{error}</p>}
    </div>
  );
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart, updateQty, removeItem, setItemStock } = useCart();
  const router = useRouter();
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({
    name: '', phone: '', email: '',
    line1: '', line2: '', city: '', state: '', pincode: '', landmark: '',
    country: 'India',
  });
  const [touched, setTouched] = useState({});

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || null))
      .catch(() => {});
  }, []);

  const isInternational = useMemo(() => {
    const c = String(form.country || '').trim().toLowerCase();
    return Boolean(c && c !== 'india' && c !== 'in');
  }, [form.country]);

  const availableCountries = useMemo(() => {
    if (!settings?.internationalShippingEnabled) return [];
    return (settings.internationalShipping || [])
      .filter((r) => r.enabled !== false && String(r.country || '').trim().toLowerCase() !== 'india')
      .map((r) => r.country);
  }, [settings]);

  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [discount, setDiscount] = useState(0);

  const [wholesaleDiscount, setWholesaleDiscount] = useState(0);
  const [wholesaleTier, setWholesaleTier] = useState(null);
  const [nextWholesaleTier, setNextWholesaleTier] = useState(null);
  const [piecesNeededForNextTier, setPiecesNeededForNextTier] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [checkingStock, setCheckingStock] = useState(false);

  const [shipping, setShipping] = useState(null);
  const [baseShipping, setBaseShipping] = useState(null);
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [deliveryPartner, setDeliveryPartner] = useState(null);
  const [deliveryOptions, setDeliveryOptions] = useState([]);
  const [deliveryType, setDeliveryType] = useState('');
  const [freeShippingAbove, setFreeShippingAbove] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [deliverable, setDeliverable] = useState(true);
  const [shippingError, setShippingError] = useState('');
  const [serverTotal, setServerTotal] = useState(null);

  const isInternationalPaymentAllowed = Boolean(settings?.internationalPaymentEnabled);

  useEffect(() => {
    if (isInternational) {
      setPaymentMethod(isInternationalPaymentAllowed ? 'international' : '');
    } else {
      setPaymentMethod('razorpay');
    }
  }, [isInternational, isInternationalPaymentAllowed]);

  const totalDiscount = discount + wholesaleDiscount;
  const discountedSubtotal = Math.max(0, subtotal - totalDiscount);
  const total = serverTotal !== null ? serverTotal : shipping !== null ? Math.round(discountedSubtotal + shipping) : null;

  const errors = useMemo(() => {
    const vMap = getValidators(isInternational);
    const e = {};
    Object.keys(vMap).forEach((k) => { e[k] = vMap[k](form[k] || ''); });
    return e;
  }, [form, isInternational]);

  const isFormValid = Object.values(errors).every((m) => !m);
  const touch = (field) => setTouched((t) => ({ ...t, [field]: true }));
  const err = (field) => (touched[field] ? errors[field] : '');

  const orderItemsPayload = useMemo(
    () =>
      items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        size: i.size,
        sleeveType: i.sleeveType || '',
        zipType: i.zipType || '',
        pantOption: i.pantOption,
        shawlOption: i.shawlOption,
        qty: i.qty,
        isCombo: i.isCombo || false,
        comboId: i.comboId,
        ...(i.packDetails ? { packDetails: i.packDetails } : {}),
      })),
    [items]
  );

  const fetchShipping = useCallback(async () => {
    setShippingLoading(true);
    try {
      const res = await fetch('/api/cart/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: orderItemsPayload,
          couponCode: appliedCoupon,
          state: form.state,
          country: form.country || 'India',
          deliveryType,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setShipping(data.shippingFee);
        setBaseShipping(data.baseShippingFee ?? data.shippingFee);
        setDeliveryCharge(data.deliveryCharge || 0);
        setDeliveryPartner(data.deliveryPartner || null);
        if (Array.isArray(data.deliveryOptions)) {
          setDeliveryOptions(data.deliveryOptions);
          if (!deliveryType && data.deliveryOption?.id) {
            setDeliveryType(data.deliveryOption.id);
          } else if (
            deliveryType &&
            data.deliveryOptions.length > 0 &&
            !data.deliveryOptions.some((o) => o.id === deliveryType)
          ) {
            setDeliveryType(data.deliveryOption?.id || data.deliveryOptions[0].id);
          }
        }
        setFreeShippingAbove(data.freeShippingAbove);
        setDeliverable(data.deliverable !== false);
        setWholesaleDiscount(data.wholesaleDiscount || 0);
        setWholesaleTier(data.wholesaleTier || null);
        setNextWholesaleTier(data.nextWholesaleTier || null);
        setPiecesNeededForNextTier(data.piecesNeededForNextTier || 0);
        setServerTotal(data.total);
        setShippingError('');
      } else {
        setDeliverable(false);
        setShippingError(data.error || 'Could not calculate shipping');
        setShipping(null);
        setBaseShipping(null);
        setDeliveryCharge(0);
      }
    } catch {
      toast.error('Could not calculate shipping');
    } finally {
      setShippingLoading(false);
    }
  }, [orderItemsPayload, appliedCoupon, form.state, form.country, deliveryType]);

  useEffect(() => { fetchShipping(); }, [fetchShipping]);

  function update(field, value) {
    if (field === 'phone') value = cleanPhone(value, isInternational);
    if (field === 'pincode' && !isInternational) value = value.replace(/\D/g, '').slice(0, 6);
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function applyCoupon(codeArg) {
    const code = (typeof codeArg === 'string' ? codeArg : coupon).trim();
    if (!code) { toast.error('Enter a coupon code'); return; }

    setApplyingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        setDiscount(data.discount);
        setAppliedCoupon(code.toUpperCase());
        setCoupon(code.toUpperCase());
        toast.success(data.message);
      } else {
        setDiscount(0);
        setAppliedCoupon('');
        toast.error(data.message || 'Invalid coupon');
      }
    } catch {
      toast.error('Could not apply coupon, please try again');
    } finally {
      setApplyingCoupon(false);
    }
  }

  function removeCoupon() {
    setDiscount(0);
    setAppliedCoupon('');
    setCoupon('');
  }

  useEffect(() => {
    if (appliedCoupon) applyCoupon(appliedCoupon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  async function validateStockBeforeOrder() {
    setCheckingStock(true);
    try {
      const res = await fetch('/api/cart/validate-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            size: i.size,
            qty: i.qty,
            name: i.name,
            isCombo: i.isCombo || false,
            comboId: i.comboId,
            packKey: i.packKey,
            packDetails: i.packDetails,
            sleeveType: i.sleeveType,
            zipType: i.zipType,
            pantOption: i.pantOption,
            shawlOption: i.shawlOption,
          })),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Could not verify stock, please try again');
        return false;
      }

      if (data.valid) return true;

      data.issues.forEach((issue) => {
        const key = cartKey(issue);
        if (issue.reason === 'unavailable' || issue.reason === 'out_of_stock') {
          toast.error(`${issue.name || 'An item'} is out of stock and was removed from your cart`);
          removeItem(key);
        } else if (issue.reason === 'insufficient_stock') {
          toast.error(`Only ${issue.availableStock} left of ${issue.name || 'an item'} — quantity adjusted`);
          updateQty(key, issue.availableStock);
          setItemStock(key, issue.availableStock);
        }
      });

      return false;
    } catch {
      toast.error('Could not verify stock, please try again');
      return false;
    } finally {
      setCheckingStock(false);
    }
  }

  async function placeOrder() {
    if (!isFormValid) {
      setTouched({ name: true, phone: true, email: true, line1: true, city: true, state: true, pincode: true, country: true });
      const firstError = Object.values(errors).find(Boolean);
      toast.error(firstError || 'Please fix the highlighted fields');
      return;
    }
    if (!deliverable) {
      toast.error(shippingError || `Sorry, we don't deliver to ${isInternational ? form.country : form.state} yet`);
      return;
    }
    if (isInternational && !isInternationalPaymentAllowed) {
      toast.error('International online payments are currently unavailable');
      return;
    }
    if (items.length === 0) { toast.error('Your cart is empty'); return; }
    if (shipping === null) { toast.error('Shipping is still being calculated, please wait'); return; }

    setSubmitting(true);

    const stockOk = await validateStockBeforeOrder();
    if (!stockOk) {
      setSubmitting(false);
      return;
    }

    const cleanForm = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      line1: form.line1.trim(),
      line2: form.line2.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      landmark: form.landmark.trim(),
      country: form.country.trim() || 'India',
    };

    const activePaymentMethod = isInternational ? 'international' : 'razorpay';

    try {
      if (activePaymentMethod === 'razorpay' || activePaymentMethod === 'international') {
        const orderRes = await fetch('/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItemsPayload,
            customer: { name: cleanForm.name, phone: cleanForm.phone, email: cleanForm.email },
            shippingAddress: cleanForm,
            couponCode: appliedCoupon,
            expectedTotal: total,
            paymentMethod: activePaymentMethod,
            country: cleanForm.country,
            deliveryType,
          }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          toast.error(orderData.error || 'Payment gateway error');
          if (orderRes.status === 409) fetchShipping();
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.order.amount,
          currency: 'INR',
          name: 'Stitch & Fold',
          order_id: orderData.order.id,
          prefill: { name: cleanForm.name, contact: cleanForm.phone, email: cleanForm.email },
          theme: { color: '#B86F66' },
          handler: async function (response) {
            const finalRes = await fetch('/api/orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                items: orderItemsPayload,
                customer: { name: cleanForm.name, phone: cleanForm.phone, email: cleanForm.email },
                shippingAddress: cleanForm,
                couponCode: appliedCoupon,
                paymentMethod: activePaymentMethod,
                deliveryType,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const finalData = await finalRes.json();
            if (finalRes.ok) {
              clearCart();
              router.push(`/order-success/${finalData.order._id}`);
            } else {
              toast.error(
                `Payment received — confirming your order. If it doesn't appear shortly, contact support with payment ID ${response.razorpay_payment_id}.`,
                { duration: 8000 }
              );
              clearCart();
              router.push('/');
            }
            setSubmitting(false);
          },
          modal: { ondismiss: () => setSubmitting(false) },
        });
        rzp.open();
      } else {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItemsPayload,
            customer: { name: cleanForm.name, phone: cleanForm.phone, email: cleanForm.email },
            shippingAddress: cleanForm,
            couponCode: appliedCoupon,
            paymentMethod: 'cod',
            deliveryType,
          }),
        });
        const data = await res.json();
        if (res.ok) { clearCart(); router.push(`/order-success/${data.order._id}`); }
        else { toast.error(data.error || 'Could not place order'); }
        setSubmitting(false);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  const placeOrderDisabled =
    submitting || shippingLoading || checkingStock || applyingCoupon ||
    shipping === null || !deliverable || !isFormValid ||
    (isInternational && !isInternationalPaymentAllowed) ||
    (!isInternational && paymentMethod !== 'razorpay') ||
    (isInternational && paymentMethod !== 'international');

  const amountToFreeShipping =
    freeShippingAbove !== null && freeShippingAbove > 0
      ? freeShippingAbove - discountedSubtotal
      : 0;
  const showFreeShippingBanner =
    deliverable && shipping !== null && shipping > 0 && amountToFreeShipping > 0;

  const applyDisabled = applyingCoupon || !coupon.trim();

  return (
    <div className="relative overflow-hidden bg-[#F5ECF5] paper-texture min-h-screen py-8 sm:py-14">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <BotanicalSprig flip className="hidden sm:block absolute -top-2 -right-8 w-44 opacity-55 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#76605F] mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#9A564E] transition-colors">Home</Link>
          <span className="text-[#B86F66]">&gt;</span>
          <Link href="/cart" className="hover:text-[#9A564E] transition-colors">Shopping Bag</Link>
          <span className="text-[#B86F66]">&gt;</span>
          <span className="text-[#3A2A24] font-medium">Checkout</span>
        </nav>

        {/* Header */}
        <div className="mb-7 border-b border-dashed border-[#E3D4D9] pb-4 flex items-end justify-between gap-4">
          <div>
            <p className="font-script text-2xl text-[#B86F66] leading-none mb-0.5">
              Almost Yours
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3A2A24] leading-tight">
              Checkout
            </h1>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#7D8669] font-medium bg-[#E6E9DF] px-3 py-1.5 rounded-full border border-[#7D8669]/25">
            <Lock size={12} />
            Secure Checkout
          </span>
        </div>

        {/* Status Banners */}
        {nextWholesaleTier && piecesNeededForNextTier > 0 && (
          <div className="text-xs sm:text-[13px] py-3 px-4 mb-4 rounded-2xl bg-[#ECE0EC] border border-dashed border-[#D59E96] text-[#3A2A24]">
            Wholesale Offer: Add{' '}
            <strong className="text-[#9A564E]">{piecesNeededForNextTier} more piece{piecesNeededForNextTier > 1 ? 's' : ''}</strong>{' '}
            to unlock <strong className="text-[#9A564E]">{nextWholesaleTier.description}</strong>!
          </div>
        )}

        {showFreeShippingBanner && (
          <div className="text-xs sm:text-[13px] py-3 px-4 mb-4 rounded-2xl bg-[#E6E9DF]/70 border border-dashed border-[#7D8669]/40 text-[#3A2A24]">
            Add <strong className="text-[#5F684D]">{formatINR(amountToFreeShipping)}</strong> more to enjoy{' '}
            <strong className="text-[#5F684D]">complimentary shipping</strong>.
          </div>
        )}

        {!deliverable && (
          <div className="text-xs sm:text-[13px] py-3 px-4 mb-5 rounded-2xl border border-[#D59E96]" style={{ background: RUST_WASH, color: RUST }}>
            {shippingError || `Sorry, we don't deliver to ${isInternational ? form.country : form.state} yet. Please choose another destination.`}
          </div>
        )}

        {/* 2-Column Boutique Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ── LEFT: Shipping Details Card ── */}
          <div className="lg:col-span-7 bg-[#FCF9FC] rounded-[26px] border border-[#E3D4D9] shadow-card p-5 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#3A2A24] pb-4 mb-5 border-b border-dashed border-[#E3D4D9]">
              Shipping Details
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-medium uppercase tracking-wider block mb-1.5 text-[#76605F]">
                  Delivery Country *
                </label>
                <select
                  value={form.country}
                  onChange={(e) => update('country', e.target.value)}
                  onBlur={() => touch('country')}
                  className={inputClass}
                  style={{
                    borderColor: err('country') ? RUST : LINE,
                    color: form.country ? INK : INK_SOFT,
                  }}
                >
                  <option value="India">India (Domestic)</option>
                  {availableCountries.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {err('country') && (
                  <p className="text-[11px] mt-1 pl-1" style={{ color: RUST }}>{err('country')}</p>
                )}
              </div>

              <BoutiqueInput
                label="Full Name *"
                placeholder="Enter your full name"
                autoComplete="name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                onBlur={() => touch('name')}
                error={err('name')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <BoutiqueInput
                  label={isInternational ? 'Phone Number *' : 'Mobile Number (10 digits) *'}
                  placeholder={isInternational ? 'With country code' : 'e.g. 9791042354'}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={isInternational ? 18 : 10}
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  onBlur={() => touch('phone')}
                  error={err('phone')}
                />
                <BoutiqueInput
                  label="Email (Optional)"
                  placeholder="you@example.com"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  onBlur={() => touch('email')}
                  error={err('email')}
                />
              </div>

              <BoutiqueInput
                label="Address Line 1 *"
                placeholder="House / Flat no., Street name"
                autoComplete="address-line1"
                value={form.line1}
                onChange={(e) => update('line1', e.target.value)}
                onBlur={() => touch('line1')}
                error={err('line1')}
              />
              <BoutiqueInput
                label="Address Line 2 (Optional)"
                placeholder="Apartment, area, locality"
                autoComplete="address-line2"
                value={form.line2}
                onChange={(e) => update('line2', e.target.value)}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <BoutiqueInput
                  label="City *"
                  placeholder="e.g. Chennai"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(e) => update('city', e.target.value)}
                  onBlur={() => touch('city')}
                  error={err('city')}
                />
                <div>
                  <label className="text-[11px] font-medium uppercase tracking-wider block mb-1.5 text-[#76605F]">
                    {isInternational ? 'State / Province *' : 'State *'}
                  </label>
                  {!isInternational ? (
                    <>
                      <select
                        autoComplete="address-level1"
                        value={form.state}
                        onChange={(e) => update('state', e.target.value)}
                        onBlur={() => touch('state')}
                        className={inputClass}
                        style={{
                          borderColor: err('state') ? RUST : LINE,
                          color: form.state ? INK : INK_SOFT,
                        }}
                      >
                        <option value="">Select state *</option>
                        {INDIAN_STATES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {err('state') && (
                        <p className="text-[11px] mt-1 pl-1" style={{ color: RUST }}>{err('state')}</p>
                      )}
                    </>
                  ) : (
                    <BoutiqueInput
                      placeholder="State / Province *"
                      autoComplete="address-level1"
                      value={form.state}
                      onChange={(e) => update('state', e.target.value)}
                      onBlur={() => touch('state')}
                      error={err('state')}
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <BoutiqueInput
                  label={isInternational ? 'Postal Code / Zip *' : 'Pincode (6 digits) *'}
                  placeholder={isInternational ? 'Postal code' : 'e.g. 600073'}
                  inputMode={isInternational ? 'text' : 'numeric'}
                  maxLength={isInternational ? 10 : 6}
                  autoComplete="postal-code"
                  value={form.pincode}
                  onChange={(e) => update('pincode', e.target.value)}
                  onBlur={() => touch('pincode')}
                  error={err('pincode')}
                />
                <BoutiqueInput
                  label="Landmark (Optional)"
                  placeholder="Near park, temple, etc."
                  value={form.landmark}
                  onChange={(e) => update('landmark', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* ── RIGHT: Sticky Order Summary & Payment ── */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <div className="bg-[#FCF9FC] rounded-[26px] border border-[#E3D4D9] shadow-boutique p-5 sm:p-7">
              <h2 className="font-display text-2xl font-semibold text-[#3A2A24] pb-4 mb-4 border-b border-dashed border-[#E3D4D9]">
                Order Summary
              </h2>

              {/* Items List */}
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {items.map((i, idx) => (
                  <div key={idx} className="flex justify-between items-start text-sm py-1.5 gap-3">
                    <span className="text-[#76605F] leading-snug">
                      <span className="text-[#3A2A24] font-medium">{i.name}</span>
                      {(i.color || i.size) && (
                        <span className="block text-[11px] text-[#76605F]">
                          {[i.color, i.packDetails ? '' : i.size, i.sleeveType, i.zipType].filter(Boolean).join(' · ')} &times;{i.qty}
                          {i.isCombo && i.pieces > 1 ? ` · ${i.qty * i.pieces} pcs` : ''}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-semibold text-[#3A2A24]">
                      {formatINR(i.price * i.qty)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Input */}
              <div className="mt-4 pt-4 border-t border-dashed border-[#E3D4D9]">
                <label className="text-[11px] font-medium uppercase tracking-wider flex items-center gap-1.5 text-[#76605F] mb-2">
                  <Tag size={12} className="text-[#B86F66]" />
                  <span>Have a Coupon?</span>
                </label>
                <div className="flex gap-2">
                  <input
                    placeholder="Enter code"
                    value={coupon}
                    disabled={Boolean(appliedCoupon) || applyingCoupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && !appliedCoupon && applyCoupon()}
                    autoCapitalize="characters"
                    className={`${inputClass} flex-1 uppercase rounded-full py-2`}
                    style={{ borderColor: LINE, opacity: appliedCoupon ? 0.7 : 1 }}
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="px-4 py-2 rounded-full text-xs font-medium border border-[#E3D4D9] text-[#76605F] hover:text-[#3A2A24] bg-[#F5ECF5] transition-colors shrink-0"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => applyCoupon()}
                      disabled={applyDisabled}
                      className="px-5 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors disabled:opacity-45 disabled:cursor-not-allowed text-white"
                      style={{ background: OLIVE }}
                    >
                      {applyingCoupon ? 'Applying…' : 'Apply'}
                    </button>
                  )}
                </div>
                {appliedCoupon && (
                  <p className="text-xs mt-2 text-[#7D8669] font-medium">
                    {appliedCoupon} applied &mdash; you saved {formatINR(discount)}!
                  </p>
                )}
              </div>

              {/* Delivery Type Selector — dynamic from /admin/settings */}
              {deliveryOptions.length > 0 && deliverable && (
                <div className="mt-5 pt-4 border-t border-dashed border-[#E3D4D9]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#76605F] mb-2.5">
                    Delivery Type
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {deliveryOptions.map((opt) => {
                      const active = deliveryType === opt.id;
                      const isExpress = /quick|express|fast|same|priority/i.test(`${opt.id} ${opt.label}`);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeliveryType(opt.id)}
                          className="text-left flex items-center gap-2 px-2.5 py-2 rounded-2xl border transition-all cursor-pointer"
                          style={{
                            borderColor: active ? ACCENT : LINE,
                            background: active ? '#FFFFFF' : '#F5ECF5',
                            boxShadow: active ? '0 8px 18px -12px rgba(151,78,80,0.45)' : 'none',
                          }}
                        >
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                            style={{
                              background: active ? (isExpress ? '#F4E1DE' : '#E6E9DF') : '#ECE0EC',
                              color: isExpress ? RUST : OLIVE,
                            }}
                          >
                            {isExpress ? <Zap size={12.5} strokeWidth={2} /> : <Truck size={12.5} strokeWidth={1.9} />}
                          </span>
                          <div className="flex-1 min-w-0 leading-tight">
                            <span className="text-xs font-semibold text-[#3A2A24] block truncate">
                              {opt.label}
                            </span>
                            {opt.eta && (
                              <span className="block text-[10px] text-[#76605F] mt-0.5 truncate">
                                {opt.eta}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Regional Delivery Partner indicator (auto-assigned from backend) */}
              {deliverable && deliveryPartner?.partner && !isInternational && (
                <div className="mt-3 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#ECE0EC]/65 border border-[#E3D4D9] text-[11px]">
                  <span className="text-[#76605F] font-medium">Delivery Partner</span>
                  <span className="font-semibold text-[#3A2A24] inline-flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: deliveryPartner.isTamilNadu ? OLIVE : ACCENT }}
                    />
                    {deliveryPartner.partner}
                    <span className="text-[#76605F] font-normal">({deliveryPartner.region})</span>
                  </span>
                </div>
              )}

              {/* Breakdown */}
              <div className="space-y-2 text-sm mt-5 pt-4 border-t border-dashed border-[#E3D4D9]">
                <div className="flex justify-between text-[#76605F]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#3A2A24]">{formatINR(subtotal)}</span>
                </div>
                {wholesaleDiscount > 0 && (
                  <div className="flex justify-between text-[#9A564E]">
                    <span>Wholesale Discount{wholesaleTier?.description ? ` (${wholesaleTier.description})` : ''}</span>
                    <span className="font-medium">−{formatINR(wholesaleDiscount)}</span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex justify-between text-[#7D8669]">
                    <span>Coupon ({appliedCoupon})</span>
                    <span className="font-medium">−{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#76605F]">
                  <span>Shipping {isInternational ? `(${form.country})` : ''}</span>
                  <span>
                    {!deliverable ? (
                      <span style={{ color: RUST }}>Unavailable</span>
                    ) : shippingLoading ? (
                      <span className="opacity-65 italic text-xs">Calculating…</span>
                    ) : baseShipping === 0 ? (
                      <span className="text-[#7D8669] font-semibold">Free</span>
                    ) : baseShipping !== null ? (
                      <span className="font-medium text-[#3A2A24]">{formatINR(baseShipping)}</span>
                    ) : shipping !== null ? (
                      <span className="font-medium text-[#3A2A24]">{formatINR(shipping)}</span>
                    ) : (
                      <span className="opacity-60">—</span>
                    )}
                  </span>
                </div>
                {deliverable && deliveryCharge > 0 && (
                  <div className="flex justify-between text-[#9A564E]">
                    <span>
                      {deliveryOptions.find((o) => o.id === deliveryType)?.label || 'Express Delivery'}
                      {deliveryOptions.find((o) => o.id === deliveryType)?.eta
                        ? ` (${deliveryOptions.find((o) => o.id === deliveryType).eta})`
                        : ''}
                    </span>
                    <span className="font-semibold">+{formatINR(deliveryCharge)}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-dashed border-[#E3D4D9]">
                <span className="text-sm font-semibold uppercase tracking-wider text-[#3A2A24]">Total</span>
                <span className="font-display text-3xl font-bold text-[#3A2A24]">
                  {deliverable && total !== null ? formatINR(total) : '—'}
                </span>
              </div>

              {/* Payment Method — Single Row */}
              <div className="mt-6 pt-5 border-t border-dashed border-[#E3D4D9]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#76605F] mb-3">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-2xl border transition-all ${
                      !isInternational ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                    }`}
                    style={{
                      borderColor: !isInternational && paymentMethod === 'razorpay' ? ACCENT : LINE,
                      background: !isInternational && paymentMethod === 'razorpay' ? '#FFFFFF' : '#F5ECF5',
                    }}
                  >
                    <input
                      type="radio"
                      name="checkoutPaymentMethod"
                      value="razorpay"
                      disabled={isInternational}
                      checked={!isInternational && paymentMethod === 'razorpay'}
                      onChange={() => { if (!isInternational) setPaymentMethod('razorpay'); }}
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ accentColor: ACCENT }}
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs sm:text-[13px] font-semibold text-[#3A2A24] block leading-tight">
                        Pay Online
                      </span>
                      <p className="text-[10.5px] text-[#76605F] mt-0.5 leading-snug">
                        Cards / UPI / Netbanking
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-2xl border transition-all ${
                      isInternational && isInternationalPaymentAllowed ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                    }`}
                    style={{
                      borderColor: isInternational && paymentMethod === 'international' ? ACCENT : LINE,
                      background: isInternational && paymentMethod === 'international' ? '#FFFFFF' : '#F5ECF5',
                    }}
                  >
                    <input
                      type="radio"
                      name="checkoutPaymentMethod"
                      value="international"
                      disabled={!isInternational || !isInternationalPaymentAllowed}
                      checked={isInternational && paymentMethod === 'international'}
                      onChange={() => {
                        if (isInternational && isInternationalPaymentAllowed) setPaymentMethod('international');
                      }}
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ accentColor: ACCENT }}
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs sm:text-[13px] font-semibold text-[#3A2A24] block leading-tight">
                        International
                      </span>
                      <p className="text-[10.5px] text-[#76605F] mt-0.5 leading-snug">
                        Global card payments
                      </p>
                    </div>
                  </label>
                </div>

                {isInternational && !isInternationalPaymentAllowed && (
                  <div className="mt-2.5 text-xs py-2.5 px-3.5 rounded-xl border border-[#D59E96]" style={{ background: RUST_WASH, color: RUST }}>
                    International online payments are currently unavailable. Please contact store support.
                  </div>
                )}
              </div>

              {/* Place Order CTA */}
              <button
                type="button"
                onClick={placeOrder}
                disabled={placeOrderDisabled}
                className="btn-stitched w-full mt-6 py-3.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting
                  ? (checkingStock ? 'Checking stock…' : 'Placing Order…')
                  : !isFormValid
                    ? 'Complete Shipping Details'
                    : !deliverable
                      ? (shippingError || `Not deliverable to ${isInternational ? form.country : form.state}`)
                      : (isInternational && !isInternationalPaymentAllowed)
                        ? 'Payment unavailable for this country'
                        : shippingLoading
                          ? 'Calculating shipping…'
                          : total !== null
                            ? `Place Order — ${formatINR(total)}`
                            : 'Place Order'}
              </button>

              <div className="mt-5 pt-4 border-t border-dashed border-[#E3D4D9] flex items-center justify-center gap-5 text-[11px] text-[#76605F]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[#7D8669]" />
                  Razorpay Secured
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck size={14} className="text-[#B86F66]" />
                  Tracked Delivery
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
