import { unstable_noStore as noStore } from 'next/cache';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Mail, Phone, MessageCircle, ArrowRight, Instagram } from 'lucide-react';
import { BotanicalSprig, LotusDivider } from '@/components/Decor';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';

export const metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with Stitch & Fold for handcrafted fashion orders, sizing help, and custom boutique enquiries.',
};

async function getContactSettings() {
  noStore();
  if (!process.env.MONGODB_URI) return {};
  try {
    await dbConnect();
    const s = await Settings.findOne({ key: 'global' }).lean();
    return JSON.parse(JSON.stringify(s || {}));
  } catch {
    return {};
  }
}

function formatDisplayPhone(raw) {
  if (!raw) return '';
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 12 && digits.startsWith('91')) return `+91 ${digits.slice(2)}`;
  if (digits.length === 10) return `+91 ${digits}`;
  return String(raw).startsWith('+') ? String(raw) : `+${digits}`;
}

export default async function ContactPage() {
  const settings = await getContactSettings();

  const storeName = settings?.storeName?.trim() || 'Stitch & Fold';
  const tagline = settings?.tagline?.trim() || 'Thoughtfully Crafted';
  const address = settings?.address?.trim() || '';
  const email = settings?.email?.trim() || '';
  const rawContact = settings?.whatsapp || settings?.phone || '';
  const phoneDigits = String(rawContact).replace(/\D/g, '');
  const displayPhone = formatDisplayPhone(settings?.phone || settings?.whatsapp || '');
  const instagram = settings?.instagram?.trim() || '';
  const mapsUrl = address ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : '';

  const addressLines = (() => {
    if (!address) return [];
    if (address.includes('\n')) return address.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3);
    const parts = address.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length <= 3) return parts;
    const perLine = Math.ceil(parts.length / 3);
    return [
      parts.slice(0, perLine).join(', '),
      parts.slice(perLine, perLine * 2).join(', '),
      parts.slice(perLine * 2).join(', '),
    ].filter(Boolean);
  })();

  return (
    <div className="relative overflow-hidden bg-[#F5ECF5] paper-texture min-h-screen py-12 sm:py-16">
      <BotanicalSprig flip className="absolute -top-2 -right-8 w-44 opacity-55 pointer-events-none" />
      <BotanicalSprig className="hidden md:block absolute bottom-10 -left-8 w-40 opacity-45 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="font-script text-3xl text-[#B86F66] leading-none mb-1">
            We&rsquo;d love to hear from you
          </p>
          <h1 className="font-display font-semibold text-4xl sm:text-5xl text-[#3A2A24]">
            Visit &amp; Contact <span className="italic text-[#9A564E]">{storeName}</span>
          </h1>
          <LotusDivider className="mt-3.5" />
        </div>

        {/* 3 Equal Boutique Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {/* Address Card */}
          <div className="rounded-[26px] bg-[#FCF9FC] border border-[#E3D4D9] shadow-soft p-6 sm:p-7 flex flex-col justify-between gap-4 transition-all hover:border-[#D59E96] hover:-translate-y-0.5">
            <div>
              <span className="w-11 h-11 rounded-full bg-[#ECE0EC] border border-dashed border-[#D59E96] flex items-center justify-center text-[#9A564E] mb-4">
                <MapPin size={19} strokeWidth={1.6} />
              </span>
              <h2 className="font-display font-semibold text-xl text-[#3A2A24] mb-2">Studio Address</h2>
              <address className="not-italic text-sm text-[#76605F] leading-relaxed">
                {addressLines.map((line, i) => (
                  <span key={i} className="block">{line}</span>
                ))}
              </address>
            </div>
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A564E] hover:text-[#3A2A24] transition-colors"
              >
                <span>Open in Maps</span>
                <ArrowRight size={13} />
              </a>
            )}
          </div>

          {/* Email Card */}
          <div className="rounded-[26px] bg-[#FCF9FC] border border-[#E3D4D9] shadow-soft p-6 sm:p-7 flex flex-col justify-between gap-4 transition-all hover:border-[#D59E96] hover:-translate-y-0.5">
            <div>
              <span className="w-11 h-11 rounded-full bg-[#E6E9DF] border border-dashed border-[#7D8669]/45 flex items-center justify-center text-[#5F684D] mb-4">
                <Mail size={19} strokeWidth={1.6} />
              </span>
              <h2 className="font-display font-semibold text-xl text-[#3A2A24] mb-2">Write to Us</h2>
              <p className="text-sm text-[#76605F] leading-relaxed mb-2">
                For order updates, fabric details, or styling enquiries.
              </p>
              {email && (
                <a href={`mailto:${email}`} className="text-sm font-medium text-[#3A2A24] hover:text-[#9A564E] break-all transition-colors">
                  {email}
                </a>
              )}
            </div>
            {email && (
              <a
                href={`mailto:${email}?subject=${encodeURIComponent(`Enquiry — ${storeName}`)}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7D8669] hover:text-[#3A2A24] transition-colors"
              >
                <span>Send an Email</span>
                <ArrowRight size={13} />
              </a>
            )}
          </div>

          {/* Call / WhatsApp Card */}
          <div className="rounded-[26px] bg-[#FCF9FC] border border-[#E3D4D9] shadow-soft p-6 sm:p-7 flex flex-col justify-between gap-4 transition-all hover:border-[#D59E96] hover:-translate-y-0.5">
            <div>
              <span className="w-11 h-11 rounded-full bg-[#F5EBD8] border border-dashed border-[#B58A63]/60 flex items-center justify-center text-[#805C2B] mb-4">
                <Phone size={19} strokeWidth={1.6} />
              </span>
              <h2 className="font-display font-semibold text-xl text-[#3A2A24] mb-2">Call or WhatsApp</h2>
              <p className="text-sm text-[#76605F] leading-relaxed mb-2">
                Quick help with sizing, availability, and delivery.
              </p>
              {displayPhone && (
                <a href={`tel:+${phoneDigits}`} className="text-sm font-medium text-[#3A2A24] hover:text-[#9A564E] transition-colors">
                  {displayPhone}
                </a>
              )}
            </div>
            {phoneDigits && (
              <a
                href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Hi ${storeName}! I have an enquiry.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A564E] hover:text-[#3A2A24] transition-colors"
              >
                <span>Chat on WhatsApp</span>
                <ArrowRight size={13} />
              </a>
            )}
          </div>
        </div>

        {/* Bottom Horizontal Stitched Banner CTA */}
        <div className="fabric-patch p-7 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-7">
          <div className="relative z-10 flex items-center gap-4 text-center md:text-left flex-col sm:flex-row">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-white border border-[#E3D4D9] shadow-soft shrink-0">
              <Image src="/logo.png" alt={`${storeName} logo`} fill sizes="80px" className="object-contain p-1" />
            </div>
            <div>
              <p className="font-script text-xl text-[#B86F66] leading-none mb-0.5">{tagline}</p>
              <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[#3A2A24]">
                Need Custom or Bulk Orders?
              </h2>
              <p className="text-xs sm:text-sm text-[#76605F] mt-1 max-w-md">
                Reach out directly on WhatsApp or visit our bulk enquiry page for tailored boutique sets.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 shrink-0">
            {phoneDigits && (
              <a
                href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Hi ${storeName}! I would like to enquire.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-stitched px-6 py-3 text-sm"
              >
                <MessageCircle size={16} />
                <span>WhatsApp Care</span>
              </a>
            )}
            <Link href="/bulk-enquiry" className="btn-olive px-6 py-3 text-sm">
              <span>Bulk Enquiry</span>
              <ArrowRight size={15} />
            </Link>
            {instagram && (
              <a
                href={`https://instagram.com/${instagram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-11 h-11 rounded-full bg-[#FCF9FC] border border-[#E3D4D9] hover:border-[#B86F66] flex items-center justify-center text-[#9A564E] transition-colors"
              >
                <Instagram size={17} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
