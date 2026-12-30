import { unstable_noStore as noStore } from 'next/cache';
import { MapPin, Phone, Mail, Instagram, Heart } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';
import Settings from '@/models/Settings';
import FooterLinks from './FooterLinks';
import { BotanicalSprig } from './Decor';

async function getFooterData() {
  noStore();
  if (!process.env.MONGODB_URI) {
    return { categories: [], settings: {} };
  }
  try {
    await dbConnect();
    const [categories, settings] = await Promise.all([
      Category.find({ isActive: true, parent: null })
        .select('name slug')
        .sort({ sortOrder: 1, name: 1 })
        .limit(8)
        .lean(),
      Settings.findOne({ key: 'global' }).lean(),
    ]);

    return {
      categories: JSON.parse(JSON.stringify(categories || [])),
      settings: JSON.parse(JSON.stringify(settings || {})),
    };
  } catch {
    return { categories: [], settings: {} };
  }
}

function formatDisplayPhone(raw) {
  if (!raw) return '';
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits}`;
  }
  return String(raw).startsWith('+') ? String(raw) : `+${digits}`;
}

export default async function Footer() {
  const { categories, settings } = await getFooterData();

  // 100% driven by MongoDB Settings (/admin/settings) & Categories (/admin/categories)
  const storeName = settings?.storeName?.trim() || '';
  const tagline = settings?.tagline?.trim() || '';
  const description = (settings?.footerDescription || settings?.seoDescription || '').trim();
  const logo = settings?.logo?.trim() || '/logo.png';
  const email = settings?.email?.trim() || '';
  const rawContact = settings?.whatsapp || settings?.phone || '';
  const phoneDigits = String(rawContact).replace(/\D/g, '');
  const displayPhone = formatDisplayPhone(settings?.phone || settings?.whatsapp || '');
  const instagram = settings?.instagram?.trim() || '';
  const address = settings?.address?.trim() || '';

  const categoriesTitle = settings?.footerCategoriesTitle?.trim() || 'Shop';
  const exploreTitle = settings?.footerExploreTitle?.trim() || 'Explore';
  const supportTitle = settings?.footerSupportTitle?.trim() || 'Customer Care';
  const contactTitle = settings?.footerContactTitle?.trim() || 'Visit & Contact';

  const navLinks = (Array.isArray(settings?.footerExploreLinks) ? settings.footerExploreLinks : []).filter(
    (l) => l?.label && l?.href
  );
  const supportLinks = (Array.isArray(settings?.footerSupportLinks) ? settings.footerSupportLinks : []).filter(
    (l) => l?.label && l?.href
  );

  const copyrightText =
    settings?.footerCopyright?.trim() ||
    `© ${new Date().getFullYear()}${storeName ? ` ${storeName}` : ''}. All rights reserved.`;
  const creditText = settings?.footerCreditText?.trim() || '';
  const creditUrl = settings?.footerCreditUrl?.trim() || '';

  const addressLines = (() => {
    if (!address) return [];
    if (address.includes('\n')) {
      return address.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3);
    }
    const parts = address.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length <= 3) return parts;
    const perLine = Math.ceil(parts.length / 3);
    return [
      parts.slice(0, perLine).join(', '),
      parts.slice(perLine, perLine * 2).join(', '),
      parts.slice(perLine * 2).join(', '),
    ].filter(Boolean);
  })();

  const hasContactInfo = Boolean(addressLines.length || email || displayPhone || instagram);

  return (
    <footer className="relative mt-16 overflow-hidden bg-gradient-to-b from-[#F5ECF5] via-[#ECE0EC]/75 to-[#E8DCE8]/60 border-t border-dashed border-[#D59E96]/70 text-[#3A2A24]">
      <BotanicalSprig className="absolute -bottom-2 -left-4 w-36 sm:w-44 opacity-50" />
      <BotanicalSprig flip className="absolute top-2 -right-4 w-36 sm:w-44 opacity-55" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-5 lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-white border border-[#E3D4D9] shadow-[0_8px_22px_-10px_rgba(70,41,35,0.2)] transition-transform duration-300 group-hover:scale-105">
                <Image
                  src={logo}
                  alt={storeName ? `${storeName} logo` : 'Store logo'}
                  fill
                  sizes="96px"
                  className="object-contain p-1"
                />
              </div>
              {(storeName || tagline) && (
                <div>
                  {storeName && (
                    <span className="font-display text-2xl sm:text-3xl font-semibold text-[#3A2A24] block leading-none">
                      {storeName}
                    </span>
                  )}
                  {tagline && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-[#76605F] mt-1">
                      {tagline}
                      <Heart size={12} className="text-[#B86F66]" fill="#D59E96" />
                    </span>
                  )}
                </div>
              )}
            </Link>

            {description && (
              <p className="text-sm leading-relaxed text-[#76605F] max-w-sm">
                {description}
              </p>
            )}
          </div>

          {/* Dynamic Explore Links + Customer Care Links */}
          <div className="md:col-span-7 lg:col-span-4">
            <FooterLinks
              categories={categories}
              navLinks={navLinks}
              supportLinks={supportLinks}
              categoriesTitle={categoriesTitle}
              exploreTitle={exploreTitle}
              supportTitle={supportTitle}
              phoneDigits={phoneDigits}
              storeName={storeName}
            />
          </div>

          {/* Contact Column — refined boutique icon badges */}
          {hasContactInfo && (
            <div className="md:col-span-12 lg:col-span-4 space-y-3.5 text-sm text-[#3A2A24]">
              <h3 className="font-display font-semibold text-base tracking-wide text-[#3A2A24] mb-3">
                {contactTitle}
              </h3>

              {addressLines.length > 0 && (
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 text-[#76605F] hover:text-[#3A2A24] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#ECE0EC] border border-[#E3D4D9] flex items-center justify-center text-[#9A564E] shrink-0 mt-0.5 group-hover:bg-[#B86F66] group-hover:text-white group-hover:border-[#B86F66] transition-colors">
                    <MapPin size={14} strokeWidth={1.7} />
                  </span>
                  <span className="leading-relaxed text-xs sm:text-[13px] pt-0.5">
                    {addressLines.map((line, i) => (
                      <span key={i} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </a>
              )}

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="group flex items-center gap-3 text-[#76605F] hover:text-[#9A564E] transition-colors text-[13px]"
                >
                  <span className="w-8 h-8 rounded-full bg-[#ECE0EC] border border-[#E3D4D9] flex items-center justify-center text-[#9A564E] shrink-0 group-hover:bg-[#B86F66] group-hover:text-white group-hover:border-[#B86F66] transition-colors">
                    <Mail size={14} strokeWidth={1.7} />
                  </span>
                  <span className="break-all">{email}</span>
                </a>
              )}

              {displayPhone && (
                <a
                  href={`tel:+${phoneDigits}`}
                  className="group flex items-center gap-3 text-[#76605F] hover:text-[#9A564E] transition-colors text-[13px]"
                >
                  <span className="w-8 h-8 rounded-full bg-[#ECE0EC] border border-[#E3D4D9] flex items-center justify-center text-[#9A564E] shrink-0 group-hover:bg-[#B86F66] group-hover:text-white group-hover:border-[#B86F66] transition-colors">
                    <Phone size={14} strokeWidth={1.7} />
                  </span>
                  <span>{displayPhone}</span>
                </a>
              )}

              {instagram && (
                <a
                  href={`https://instagram.com/${instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={storeName ? `${storeName} Instagram` : 'Instagram'}
                  className="group flex items-center gap-3 text-[13px] text-[#76605F] hover:text-[#9A564E] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#ECE0EC] border border-[#E3D4D9] flex items-center justify-center text-[#9A564E] shrink-0 group-hover:bg-[#B86F66] group-hover:text-white group-hover:border-[#B86F66] transition-colors">
                    <Instagram size={14} strokeWidth={1.7} />
                  </span>
                  <span>@{instagram.replace('@', '')}</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* Bottom Stitched Bar */}
        <div className="mt-12 pt-6 border-t border-dashed border-[#D59E96]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#76605F]">
          <p>{copyrightText}</p>
          <a
            href="https://www.nexirasolution.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[#3A2A24] transition-colors"
          >
            <span>Designed &amp; Crafted by</span>
            <span className="font-semibold text-[#9A564E]">Nexira Solution</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
