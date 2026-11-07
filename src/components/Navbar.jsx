import { useState, useEffect } from "react";

const links = [
  { label: "Home", href: "#" },
  { label: "About", href: "#" },
  { label: "Weddings", href: "#", active: true }, // Matches the underline in your image
  { label: "Pool", href: "#" },
  { label: "Gallery", href: "#" },
  { label: "Offers", href: "#" },
  { label: "Accommodations", href: "#" },
  { label: "Dining", href: "#" },
  { label: "Contact", href: "#" },
];

function VatikaLogo() {
  return (
    <div className="flex items-center gap-3 text-white">
      {/* Logo Icon Placeholder - Replace with your actual logo image if you have one */}
      <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#c9a45c]">
        <svg viewBox="0 0 24 24" className="h-8 w-8 text-[#c9a45c]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 21V10M12 15c-3-1-5-3-6-6M12 13c3-1 5-3 6-6M12 10c-2-1.5-3-4-3-7M12 10c2-1.5 3-4 3-7" />
          <circle cx="8" cy="8" r="1.5" fill="currentColor" />
          <circle cx="16" cy="7" r="1.5" fill="currentColor" />
          <circle cx="12" cy="4" r="1.5" fill="currentColor" />
        </svg>
      </div>
      
      {/* Brand Text */}
      <div className="flex flex-col leading-none">
        <span className="font-['Cormorant_SC',serif] text-[26px] font-semibold tracking-[0.15em]">
          KALASH VATIKA
        </span>
        <span className="mt-1 text-[9px] tracking-[0.25em] text-[#c9a45c]">
          RESORT • GORAKHPUR
        </span>
      </div>
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[3vw] transition-all duration-300 ${
        scrolled ? "bg-[#58111A] py-2 shadow-lg" : "bg-transparent py-4"
      }`}
    >
      {/* Logo */}
      <a href="#" aria-label="Kalash Vatika Home">
        <VatikaLogo />
      </a>

      {/* Links */}
      <ul
        className={`${
          open ? "flex" : "hidden"
        } absolute left-[3vw] right-[3vw] top-full mt-2 flex-col items-start gap-5 rounded-2xl bg-[#58111A]/95 p-6 shadow-xl backdrop-blur-md lg:static lg:mt-0 lg:flex lg:flex-row lg:items-center lg:gap-6 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none`}
      >
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              className={`inline-flex items-center font-['Cormorant_SC',serif] text-[19px] font-semibold tracking-wide transition-colors hover:text-[#d9b25f] ${
                l.active 
                  ? "text-[#d9b25f] border-b-2 border-[#d9b25f] pb-1" 
                  : "text-[#fff6e6] pb-1"
              }`}
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>

      {/* Right side (Hamburger for mobile) */}
      <div className="flex items-center lg:hidden">
        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="relative h-6 w-8"
        >
          <span className={`absolute left-0 h-0.5 w-full rounded bg-white transition-all ${open ? "top-[11px] rotate-45" : "top-0"}`} />
          <span className={`absolute left-0 top-[11px] h-0.5 w-full rounded bg-white transition-opacity ${open ? "opacity-0" : "opacity-100"}`} />
          <span className={`absolute left-0 h-0.5 w-full rounded bg-white transition-all ${open ? "top-[11px] -rotate-45" : "bottom-0"}`} />
        </button>
      </div>
    </nav>
  );
}