import React from "react";

/**
 * Footer – React + Tailwind CSS
 * Add Poppins in your index.html:
 * <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
 * Tailwind config (optional): fontFamily: { sans: ["Poppins", "sans-serif"] }
 */

const BRAND = "#733a1d"; // brown used for headings, icons, bottom bar

const menuLinks = [
  { label: "Home", href: "/" },
  { label: "Contact", href: "/contact" },
  { label: "Terms & Condition", href: "/terms" },
  { label: "FAQ", href: "/faq" },
];

const categories = [
  [
    { label: "Dry Fruits", href: "/collections/dry-fruits" }, { label: "Bakery & Cookies", href: "/collections/chikki" }, { label: "Travel Essentials", href: "/collections/travel-essentials" },
    { label: "Khakra", href: "/collections/khakra" }, { label: "Mukhwas", href: "/collections/mukhwas" }, { label: "Chocolates", href: "/collections/hm-chocolate" },
  ],
  [
    { label: "Dry Snacks", href: "/collections/dry-snacks" }, { label: "Fresh Farsan", href: "/collections/fresh-farsan" }, { label: "Fresh Dips", href: "/collections/fresh-dips" },
    { label: "Mithai", href: "/collections/mithai" }, { label: "Pickles & Chutneys", href: "/collections/pickles" },
  ],
];

const LocationIcon = () => (
  <svg viewBox="0 0 24 24" className="h-9 w-9" fill={BRAND} aria-hidden="true">
    <path d="M21.5 2.5 2.8 10.2c-.7.3-.6 1.3.1 1.5l7.2 2.2 2.2 7.2c.2.7 1.2.8 1.5.1L21.5 2.5Z" />
  </svg>
);

const MailIcon = () => (
  <svg viewBox="0 0 24 24" className="h-10 w-10" fill={BRAND} aria-hidden="true">
    <path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v.4l-10 6.3L2 5.9v-.4Zm0 3.1V18.5A1.5 1.5 0 0 0 3.5 20h17a1.5 1.5 0 0 0 1.5-1.5V8.6l-9.5 6a1 1 0 0 1-1 0L2 8.6Z" />
  </svg>
);

const SocialIcon = ({ label, href, children }) => (
  <a
    href={href}
    aria-label={label}
    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#733a1d] transition hover:bg-[#f3d9c8]"
  >
    {children}
  </a>
);

const PayBadge = ({ children, className = "" }) => (
  <span
    className={`flex h-[26px] w-[38px] items-center justify-center rounded-[3px] text-[9px] font-bold ${className}`}
  >
    {children}
  </span>
);

const LinkList = ({ items }) => (
  <ul>
    {items.map((item) => (
      <li key={item.label} className="border-b border-dashed border-gray-400">
        <a
          href={item.href}
          className="block py-[11px] text-[14px] tracking-wide text-gray-600 transition-colors hover:text-[#733a1d]"
        >
          {item.label}
        </a>
      </li>
    ))}
  </ul>
);

export default function Footer({ logoSrc = "" }) {
  return (
    <footer className="font-sans">
      {/* Main area */}
      <div className="bg-[#fbf8f1] pt-4 pb-24">
        <div className="mx-auto max-w-[1170px] px-4">
          {/* Row 1 – about / address / contact */}
          <div className="grid grid-cols-1 gap-10 pb-10 md:grid-cols-12">
            {/* Logo + about */}
            <div className="md:col-span-4">
              {logoSrc ? (
                <img src={logoSrc} alt="Kadam Store" className="h-[72px] w-auto" />
              ) : (
                <div className="leading-none" style={{ color: BRAND }}>
                  <span className="block text-[44px] font-bold tracking-wide">KADAM</span>
                  <div className="text-right text-[16px] font-medium tracking-[0.45em] w-[170px]">STORE</div>
                </div>
              )}
              <p className="mt-6 pr-2 text-[14.5px] leading-[30px] tracking-wide text-gray-600">
                With the objective of making indian food and snacks conveniently
                available to your doorsteps, today we offer you all categories ranging
                from dry fruits, sweets, farsan, namkeen, khakra, mukhwas, bakery
                items, fresh farsan, health foods, pickles and still counting.
              </p>
            </div>

            {/* Address */}
            <div className="md:col-span-4 md:pt-[70px]">
              <div className="flex items-start gap-4">
                <div className="mt-6 shrink-0">
                  <LocationIcon />
                </div>
                <div>
                  <h3 className="text-[17px] font-semibold" style={{ color: BRAND }}>
                    Address
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[21px] tracking-wide text-gray-600">
                    #292 Bhanu Jyoti,
                    <br />
                    Napoo Road,Matunga Central,
                    <br />
                    Opp. Matunga C.R. station
                    <br />
                    Mumbai- 400019.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="md:col-span-4 md:pt-[90px]">
              <div className="flex items-start gap-4">
                <div className="mt-1 shrink-0">
                  <MailIcon />
                </div>
                <div>
                  <h3 className="text-[17px] font-semibold" style={{ color: BRAND }}>
                    Get in touch
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[26px] tracking-wide text-gray-600">
                    <a href="tel:+919769592688" className="hover:text-[#733a1d]">
                      +91 9769592688
                    </a>
                    <br />
                    <a href="mailto:cdpl.order@gmail.com" className="hover:text-[#733a1d]">
                      cdpl.order@gmail.com
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-gray-200" />

          {/* Row 2 – menu + categories */}
          <div className="grid grid-cols-1 gap-10 pt-9 md:grid-cols-12">
            <div className="md:col-span-4 md:pr-8">
              <h3 className="mb-2 text-[17px] font-semibold" style={{ color: BRAND }}>
                Menu
              </h3>
              <LinkList items={menuLinks} />
            </div>

            <div className="md:col-span-8">
              <h3 className="mb-2 text-[17px] font-semibold" style={{ color: BRAND }}>
                Shop by categories
              </h3>
              <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                {categories.map((col, i) => (
                  <LinkList key={i} items={col} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ backgroundColor: BRAND }}>
        <div className="mx-auto flex max-w-[1170px] flex-col items-center justify-between gap-4 px-4 py-5 text-white md:flex-row">
          <p className="text-[14.5px] tracking-wide">Copyright © 2026 by Atto Infotech</p>

          <div className="flex items-center gap-3">
            <SocialIcon label="WhatsApp" href="https://api.whatsapp.com/send?phone=+91-9769592688">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z" />
              </svg>
            </SocialIcon>
            <SocialIcon label="Facebook" href="#">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M14 8V6.5c0-.7.3-1 1-1h2V2h-3c-2.8 0-4 1.8-4 4v2H7v3.5h3V22h4v-10.5h2.8L17.5 8H14Z" />
              </svg>
            </SocialIcon>
            <SocialIcon label="Instagram" href="#">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </SocialIcon>
          </div>

          <div className="flex items-center gap-2" aria-label="Accepted payments">
            <PayBadge className="bg-white font-extrabold italic text-[#1a1f71]">VISA</PayBadge>
            <PayBadge className="bg-white text-[#003087]">PayPal</PayBadge>
            <PayBadge className="bg-white">
              <span className="relative block h-4 w-6">
                <span className="absolute left-0 h-4 w-4 rounded-full bg-[#eb001b]" />
                <span className="absolute right-0 h-4 w-4 rounded-full bg-[#f79e1b] opacity-90" />
              </span>
            </PayBadge>
            <PayBadge className="bg-[#016fd0] text-white">AMEX</PayBadge>
            <PayBadge className="bg-white">
              <span className="relative block h-4 w-6">
                <span className="absolute left-0 h-4 w-4 rounded-full bg-[#e61c24]" />
                <span className="absolute right-0 h-4 w-4 rounded-full bg-[#0099df] opacity-90" />
              </span>
            </PayBadge>
          </div>
        </div>
      </div>
    </footer>
  );
}
