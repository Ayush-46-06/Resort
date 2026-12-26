import { useState, useEffect } from "react";
import { useScrollProgress } from "../hooks/useScrollReveal";

const links = [
  { label: "Home", href: "#home", page: "home" },
  { label: "About", href: "#about", page: "about" },
  { label: "Services", href: "#services", page: "services" },
  { label: "Packages", href: "#packages", page: "packages" },
  { label: "Gallery", href: "#gallery", page: "gallery" },
  { label: "Contact", href: "#contact", page: "contact" },
];

function VatikaLogo() {
  return (
    <div className="group flex items-center gap-3 text-white">
      <div className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#c9a45c] bg-[#1a080b]/40 shadow-[0_0_20px_rgba(201,164,92,0.25)] transition-transform duration-500 group-hover:scale-105 group-hover:border-[#f3d89b] sm:h-13 sm:w-13">
        <svg
          viewBox="0 0 24 24"
          className="h-7 w-7 text-[#d9b25f] transition-transform duration-500 group-hover:rotate-6"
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
        <span className="font-['Cormorant_SC',serif] text-[22px] font-semibold tracking-[0.16em] text-white sm:text-[25px]">
          KALASH VATIKA
        </span>
        <span className="mt-1 text-[8.5px] font-medium tracking-[0.26em] text-[#e7c77f] sm:text-[9px]">
          RESORT • GORAKHPUR
        </span>
      </div>
    </div>
  );
}

export default function Navbar({ activePage = "home", onNavigate }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrollProgress = useScrollProgress();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = (e, link) => {
    setOpen(false);
    if (link.page && onNavigate) {
      e.preventDefault();
      onNavigate(link.page, link.href);
    }
  };

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#3f0b12]/95 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-lg border-b border-[#d9b25f]/20"
          : "bg-gradient-to-b from-black/70 via-black/30 to-transparent py-4"
      }`}
    >
      {/* Royal Gold Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#a87b39] via-[#f5d58b] to-[#d9b25f] transition-[width] duration-150"
        style={{ width: `${scrollProgress * 100}%` }}
      />

      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-[3.5vw]">
        {/* Logo */}
        <a
          href="#home"
          aria-label="Kalash Vatika Resort Home"
          onClick={(e) => handleLinkClick(e, { page: "home", href: "#home" })}
        >
          <VatikaLogo />
        </a>

        {/* Navigation Links */}
        <ul
          className={`${
            open ? "flex animate-modal-rise" : "hidden"
          } absolute left-[3.5vw] right-[3.5vw] top-full mt-2 flex-col items-start gap-4 rounded-2xl border border-[#d9b25f]/30 bg-[#3d0a11]/97 p-6 shadow-2xl backdrop-blur-xl lg:static lg:mt-0 lg:flex lg:flex-row lg:items-center lg:gap-5 xl:gap-7 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none`}
        >
          {links.map((l) => {
            const isActive = activePage === l.page;
            return (
              <li key={l.label} className="w-full lg:w-auto">
                <a
                  href={l.href}
                  onClick={(e) => handleLinkClick(e, l)}
                  className={`group relative inline-flex w-full items-center py-1 font-['Cormorant_SC',serif] text-[18px] font-semibold tracking-wider transition-colors hover:text-[#f3d89b] lg:w-auto xl:text-[19px] ${
                    isActive ? "text-[#f3d89b]" : "text-[#fff6e6]"
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute bottom-0 left-0 h-[1.5px] bg-gradient-to-r from-[#d9b25f] to-[#f5d58b] transition-all duration-300 ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </a>
              </li>
            );
          })}

          <li className="mt-2 w-full pt-2 border-t border-white/15 lg:hidden">
            <a
              href="#book-now"
              onClick={(e) => handleLinkClick(e, { page: "book", href: "#book-now" })}
              className="btn-royal-gold block w-full rounded-full px-5 py-2.5 text-center font-['Montserrat',sans-serif] text-xs font-semibold tracking-wide text-white"
            >
              Book Now →
            </a>
          </li>
        </ul>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <a
            href="#book-now"
            onClick={(e) => handleLinkClick(e, { page: "book", href: "#book-now" })}
            className="btn-royal-gold hidden rounded-full px-5 py-2.5 font-['Montserrat',sans-serif] text-xs font-semibold tracking-wider text-white shadow-[0_6px_20px_rgba(201,164,92,0.3)] lg:inline-flex lg:items-center lg:gap-1.5"
          >
            <span>Book Now</span>
            <span aria-hidden="true">→</span>
          </a>

          {/* Hamburger for Mobile */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/25 backdrop-blur-sm lg:hidden"
          >
            <div className="relative h-4 w-5">
              <span
                className={`absolute left-0 h-0.5 w-full rounded bg-white transition-all duration-300 ${
                  open ? "top-[7px] rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-[7px] h-0.5 w-full rounded bg-[#f3d89b] transition-opacity duration-200 ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 h-0.5 w-full rounded bg-white transition-all duration-300 ${
                  open ? "top-[7px] -rotate-45" : "bottom-0"
                }`}
              />
            </div>
          </button>
        </div>
      </div>
    </nav>
  );
}
