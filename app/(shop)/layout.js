import { unstable_noStore as noStore } from 'next/cache';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getNavCategories } from '@/lib/navCategories';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';

async function getGlobalSettings() {
  noStore();
  if (!process.env.MONGODB_URI) {
    return { freeShippingAbove: null, whatsapp: '' };
  }
  try {
    await dbConnect();
    const s = await Settings.findOne({ key: 'global' })
      .select('freeShippingAbove whatsapp')
      .lean();
    return {
      freeShippingAbove: s?.freeShippingAbove ?? null,
      whatsapp: s?.whatsapp || '',
    };
  } catch {
    return { freeShippingAbove: null, whatsapp: '' };
  }
}

export default async function ShopLayout({ children }) {
  const [categories, settings] = await Promise.all([
    getNavCategories(),
    getGlobalSettings(),
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F5ECF5] text-[#3A2A24]">
      <Navbar
        categories={categories}
        whatsappNumber={settings.whatsapp}
        freeShippingAbove={settings.freeShippingAbove}
      />
      <main className="flex-1">{children}</main>
      <Footer />
      {settings.whatsapp && <WhatsAppButton phone={settings.whatsapp} />}
    </div>
  );
}
