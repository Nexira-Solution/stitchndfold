import { unstable_noStore as noStore } from 'next/cache';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getNavCategories } from '@/lib/navCategories';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import Coupon from '@/models/Coupon';

async function getLayoutData() {
  noStore();
  if (!process.env.MONGODB_URI) {
    return { freeShippingAbove: null, whatsapp: '', coupons: [] };
  }
  try {
    await dbConnect();
    const now = new Date();
    const [s, coupons] = await Promise.all([
      Settings.findOne({ key: 'global' })
        .select('freeShippingAbove whatsapp')
        .lean(),
      Coupon.find({
        isActive: true,
        $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
      })
        .select('code type value minOrderValue')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);
    return {
      freeShippingAbove: s?.freeShippingAbove ?? null,
      whatsapp: s?.whatsapp || '',
      coupons: JSON.parse(JSON.stringify(coupons || [])),
    };
  } catch {
    return { freeShippingAbove: null, whatsapp: '', coupons: [] };
  }
}

export default async function ShopLayout({ children }) {
  const [categories, layoutData] = await Promise.all([
    getNavCategories(),
    getLayoutData(),
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F5ECF5] text-[#3A2A24]">
      <Navbar
        categories={categories}
        whatsappNumber={layoutData.whatsapp}
        freeShippingAbove={layoutData.freeShippingAbove}
        coupons={layoutData.coupons}
      />
      <main className="flex-1">{children}</main>
      <Footer />
      {layoutData.whatsapp && <WhatsAppButton phone={layoutData.whatsapp} />}
    </div>
  );
}
