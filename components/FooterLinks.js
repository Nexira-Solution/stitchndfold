'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, MessageCircle } from 'lucide-react';

function AccordionSection({ id, title, openSection, onToggle, children }) {
  const isOpen = openSection === id;
  return (
    <div className="border-b border-[#E3D4D9] sm:border-0">
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="w-full flex items-center justify-between py-3.5 sm:py-0 sm:mb-4 sm:pointer-events-none sm:cursor-default"
      >
        <span className="font-display font-semibold text-base tracking-wide text-[#3A2A24]">
          {title}
        </span>
        <ChevronDown
          size={15}
          className="sm:hidden transition-transform duration-200 text-[#B86F66]"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      <div className={`${isOpen ? 'block' : 'hidden'} sm:!block pb-4 sm:pb-0`}>
        {children}
      </div>
    </div>
  );
}

export default function FooterLinks({
  categories = [],
  navLinks = [],
  supportLinks = [],
  categoriesTitle = 'Shop',
  exploreTitle = 'Explore',
  supportTitle = 'Customer Care',
  phoneDigits = '',
  storeName = '',
}) {
  const [openSection, setOpenSection] = useState(null);
  const toggle = (id) => setOpenSection((prev) => (prev === id ? null : id));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 sm:gap-8">
      {navLinks.length > 0 && (
        <AccordionSection id="explore" title={exploreTitle} openSection={openSection} onToggle={toggle}>
          <ul className="space-y-2 text-sm text-[#76605F]">
            {navLinks.map((link, i) => (
              <li key={`${link.href}-${i}`}>
                <Link
                  href={link.href}
                  className="hover:text-[#9A564E] hover:translate-x-0.5 inline-block transition-all"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </AccordionSection>
      )}

      {(supportLinks.length > 0 || phoneDigits) && (
        <AccordionSection id="care" title={supportTitle} openSection={openSection} onToggle={toggle}>
          <ul className="space-y-2 text-sm text-[#76605F]">
            {supportLinks.map((link, i) => (
              <li key={`${link.href}-${i}`}>
                <Link
                  href={link.href}
                  className="hover:text-[#9A564E] hover:translate-x-0.5 inline-block transition-all"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {phoneDigits && (
              <li className="pt-2">
                <a
                  href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                    storeName ? `Hi ${storeName}, I have an enquiry.` : 'Hi, I have an enquiry.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B86F66] hover:bg-[#9A564E] text-white text-xs font-medium transition-colors"
                >
                  <MessageCircle size={13} />
                  <span>WhatsApp Care</span>
                </a>
              </li>
            )}
          </ul>
        </AccordionSection>
      )}
    </div>
  );
}
