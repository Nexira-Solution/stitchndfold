'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ListTree,
  ShoppingCart,
  Boxes,
  Image as ImageIcon,
  Sparkles,
  Clapperboard,
  Star,
  Ticket,
  Layers,
  FileBarChart,
  Settings as SettingsIcon,
  Menu,
  X,
  LogOut,
  Ruler,
  ExternalLink,
} from 'lucide-react';

// Stitch & Fold Admin Boutique Palette
const INK = '#3A2A24';
const SIDEBAR_BG = '#3A2A24';
const SIDEBAR_HOVER = '#4E3A32';
const ACCENT = '#B86F66';
const SOFT_ROSE = '#D59E96';
const LINE = '#E3D4D9';
const PAPER = '#F5ECF5';

const NAV = [
  { href: '/admin',            label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/admin/products',   label: 'Products',      icon: Package },
  { href: '/admin/categories', label: 'Categories',    icon: ListTree },
  { href: '/admin/size-charts',label: 'Size Chart',    icon: Ruler },
  { href: '/admin/orders',     label: 'Orders',        icon: ShoppingCart },
  { href: '/admin/inventory',  label: 'Inventory',     icon: Boxes },
  { href: '/admin/combos',     label: 'Combo Offers',  icon: Layers },
  { href: '/admin/banners',    label: 'Banners',       icon: ImageIcon },
  { href: '/admin/reels',      label: 'Shop by Reels', icon: Clapperboard },
  { href: '/admin/reviews',    label: 'Reviews',       icon: Star },
  { href: '/admin/coupons',    label: 'Coupons',       icon: Ticket },
  { href: '/admin/reports',    label: 'Sales Reports', icon: FileBarChart },
  { href: '/admin/cofounder',  label: 'AI Cofounder',  icon: Sparkles },
  { href: '/admin/settings',   label: 'Settings',      icon: SettingsIcon },
];

export default function AdminShell({ admin, children }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  return (
    <div className="min-h-screen flex" style={{ background: PAPER, color: INK }}>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'rgba(70, 41, 35, 0.5)', backdropFilter: 'blur(2px)' }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Fixed Boutique Operations Sidebar */}
      <aside
        className={`fixed z-50 inset-y-0 right-0 lg:right-auto lg:left-0 w-64 h-screen transform transition-transform duration-300 lg:translate-x-0 flex flex-col shadow-boutique ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{
          background: SIDEBAR_BG,
          borderLeft: '1px solid rgba(235, 209, 197, 0.14)',
          borderRight: '1px solid rgba(235, 209, 197, 0.14)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4 border-b border-dashed shrink-0"
          style={{ borderColor: 'rgba(217, 155, 153, 0.25)' }}
        >
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-white p-0.5 border border-[#B58A63]/60 shrink-0">
              <Image src="/logo.png" alt="Stitch & Fold" fill sizes="40px" className="object-contain p-0.5" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display font-bold text-lg text-[#F5ECF5]">
                Stitch &amp; Fold
              </span>
              <span
                className="text-[9.5px] tracking-[0.2em] uppercase mt-0.5"
                style={{ color: SOFT_ROSE }}
              >
                Boutique Studio
              </span>
            </div>
          </div>
          <button
            className="lg:hidden text-[#F5ECF5]/60 hover:text-white"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-y-auto no-scrollbar">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium rounded-full transition-colors"
                style={{
                  background: active ? ACCENT : 'transparent',
                  color: active ? '#FCF9FC' : '#EDE2E6',
                  border: active ? '1px dashed rgba(255,245,239,0.5)' : '1px solid transparent',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = SIDEBAR_HOVER;
                    e.currentTarget.style.color = '#FCF9FC';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#EDE2E6';
                  }
                }}
              >
                <Icon size={16} strokeWidth={active ? 2 : 1.7} />
                <span className="tracking-wide">{label}</span>
              </Link>
            );
          })}

          <div className="my-3 border-t border-dashed" style={{ borderColor: 'rgba(217, 155, 153, 0.25)' }} />

          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3.5 py-2 text-xs font-medium rounded-full text-[#DFD1BF] hover:bg-[#4E3A32] transition-colors"
          >
            <ExternalLink size={15} />
            <span>View Storefront</span>
          </Link>

          <button
            onClick={logout}
            className="flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium w-full rounded-full transition-colors text-[#D59E96] hover:bg-[#4E3A32] hover:text-white"
          >
            <LogOut size={16} />
            <span className="tracking-wide">Sign Out</span>
          </button>
        </nav>

        {admin?.email && (
          <div className="px-5 py-3 border-t border-dashed border-[#D59E96]/20 text-[11px] text-[#EDE2E6]/75 truncate">
            {admin.email}
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col lg:pl-64">
        <header
          className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 border-b shadow-soft"
          style={{ background: '#FCF9FC', borderColor: LINE }}
        >
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#E3D4D9] bg-white shrink-0">
              <Image src="/logo.png" alt="Stitch & Fold" fill sizes="48px" className="object-contain p-0.5" />
            </div>
            <span className="font-display font-bold text-lg text-[#3A2A24]">
              Stitch &amp; Fold Studio
            </span>
          </div>

          <button
            onClick={() => setOpen(true)}
            className="text-[#3A2A24] p-2 rounded-full hover:bg-[#ECE0EC]"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </header>

        <main className="admin-theme p-4 sm:p-6 lg:p-8 max-w-7xl w-full flex-1" style={{ color: INK }}>
          {children}
        </main>
      </div>
    </div>
  );
}
