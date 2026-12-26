import { BRAND, makeWhatsAppLink } from "../data/resortData";

export default function Footer({ onNavigate }) {
  const handleLink = (e, page, href) => {
    if (onNavigate && page) {
      e.preventDefault();
      onNavigate(page, href);
    }
  };

  return (
    <footer
      id="footer"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#3d0a11] to-[#230509] font-['Montserrat',sans-serif] text-[#fff6e6]"
    >
      <div
        aria-hidden="true"
        className="royal-pattern-overlay pointer-events-none absolute inset-0 opacity-30"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-14 lg:px-8">
        {/* Top Section: 4 Columns */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="flex flex-col gap-4">
            <a
              href="#home"
              onClick={(e) => handleLink(e, "home", "#home")}
              className="flex items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#d9b25f] bg-[#1a0508]/50">
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7 text-[#d9b25f]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M12 21V10M12 15c-3-1-5-3-6-6M12 13c3-1 5-3 6-6M12 10c-2-1.5-3-4-3-7M12 10c2-1.5 3-4 3-7" />
                  <circle cx="8" cy="8" r="1.5" fill="currentColor" />
                  <circle cx="16" cy="7" r="1.5" fill="currentColor" />
                  <circle cx="12" cy="4" r="1.5" fill="currentColor" />
                </svg>
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-['Cormorant_SC',serif] text-xl font-semibold tracking-[0.15em] text-white">
                  KALASH VATIKA
                </span>
                <span className="mt-1 text-[8px] tracking-[0.22em] text-[#e7c77f]">
                  RESORT • GORAKHPUR
                </span>
              </div>
            </a>

            <p className="mt-1 text-xs leading-relaxed text-white/80">
              Grand Weddings • Receptions &amp; Farewells • Roka &amp; Engagements • Swimming Pool •
              AC &amp; VVIP Halls • Education, Library &amp; Safety Training.
            </p>
            <p className="text-xs font-medium text-[#f3d89b]">{BRAND.tagline}</p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="mb-5 flex items-center gap-2 font-['Cormorant_SC',serif] text-lg font-semibold tracking-widest text-[#d9b25f]">
              QUICK LINKS
              <span className="text-[10px] opacity-70">⸻◆⸻</span>
            </h3>
            <ul className="flex flex-col gap-2.5 text-xs">
              {[
                { label: "Home", href: "#home", page: "home" },
                { label: "About Us", href: "#about", page: "about" },
                { label: "Services", href: "#services", page: "services" },
                { label: "Packages & Quote Builder", href: "#packages", page: "packages" },
                { label: "Past Events 3D Gallery", href: "#gallery", page: "gallery" },
                { label: "Contact & Inquiry", href: "#contact", page: "contact" },
                { label: "Book Now", href: "#book-now", page: "book" },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLink(e, link.page, link.href)}
                    className="inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-[#f3d89b]"
                  >
                    <span className="text-[#c9a45c] text-[10px]">›</span>
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Visit & Contact */}
          <div>
            <h3 className="mb-5 flex items-center gap-2 font-['Cormorant_SC',serif] text-lg font-semibold tracking-widest text-[#d9b25f]">
              VISIT &amp; CONTACT
              <span className="text-[10px] opacity-70">⸻◆⸻</span>
            </h3>
            <ul className="flex flex-col gap-3.5 text-xs">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 text-[#c9a45c]">📍</span>
                <span className="leading-relaxed text-white/85">{BRAND.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-[#c9a45c]">📞</span>
                <a
                  href={BRAND.phoneHref}
                  className="font-medium text-white transition-colors hover:text-[#f3d89b]"
                >
                  {BRAND.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-[#c9a45c]">💬</span>
                <a
                  href={makeWhatsAppLink(`Hello ${BRAND.name}! I would like to connect.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/85 transition-colors hover:text-[#f3d89b]"
                >
                  WhatsApp Concierge ↗
                </a>
              </li>
              <li className="mt-1 rounded-xl border border-[#d9b25f]/25 bg-white/5 p-3 leading-relaxed">
                <span className="block text-[10px] uppercase tracking-wider text-[#f3d89b]">
                  Managing Director
                </span>
                <span className="font-semibold text-white">{BRAND.director}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Get Directions */}
          <div>
            <h3 className="mb-5 flex items-center gap-2 font-['Cormorant_SC',serif] text-lg font-semibold tracking-widest text-[#d9b25f]">
              GET DIRECTIONS
              <span className="text-[10px] opacity-70">⸻◆⸻</span>
            </h3>
            <p className="mb-4 text-xs leading-relaxed text-white/80">
              Easily accessible on Hata-Pipraich Road, Gorakhpur — with ample on-site parking for
              cars and event buses.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={BRAND.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-royal-gold inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-md"
              >
                <span>Open Maps</span>
                <span>↗</span>
              </a>
              <a
                href="#book-now"
                onClick={(e) => handleLink(e, "book", "#book-now")}
                className="inline-flex items-center rounded-full border border-white/30 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#f3d89b] hover:text-[#f3d89b]"
              >
                Book Now
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-[11px] text-white/60 sm:flex-row">
          <p>© 2026 {BRAND.name}, Gorakhpur. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="text-[#f3d89b]/80">
              One Resort • 17 Major Services • 8 Additional Services
            </span>
            <a
              href="#admin"
              onClick={(e) => handleLink(e, "admin", "#admin")}
              className="text-white/55 transition-colors hover:text-[#f3d89b]"
            >
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
