export default function Footer() {
  return (
    <footer className="w-full bg-[#58111A] text-[#fff6e6] font-sans">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        
        {/* Top Section: 4 Columns */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          
          {/* Column 1: Brand & Description */}
          <div className="flex flex-col gap-4">
            {/* Logo */}
            <a href="#" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a45c]">
                <svg viewBox="0 0 24 24" className="h-7 w-7 text-[#c9a45c]" fill="none" stroke="currentColor" strokeWidth="1.5">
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
                <span className="mt-1 text-[8px] tracking-[0.2em] text-[#c9a45c]">
                  RESORT • GORAKHPUR
                </span>
              </div>
            </a>
            
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              Weddings • Receptions • Events • Swimming Pool • Pool Party.<br />
              शुभेच्छा का उत्सव, हमारे साथ...
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="mb-5 flex items-center gap-2 font-['Cormorant_SC',serif] text-lg font-semibold tracking-widest text-[#d9b25f]">
              QUICK LINKS
              <span className="text-[10px] opacity-70">⸻◆⸻</span>
            </h3>
            <ul className="flex flex-col gap-3 text-sm">
              {["Home", "Weddings", "Swimming Pool", "Accommodations", "Dining", "Contact"].map((link) => (
                <li key={link}>
                  <a href="#" className="transition-colors hover:text-[#d9b25f]">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Visit & Contact */}
          <div>
            <h3 className="mb-5 flex items-center gap-2 font-['Cormorant_SC',serif] text-lg font-semibold tracking-widest text-[#d9b25f]">
              VISIT & CONTACT
              <span className="text-[10px] opacity-70">⸻◆⸻</span>
            </h3>
            <ul className="flex flex-col gap-4 text-sm">
              <li className="flex gap-2 items-start">
                <span className="mt-0.5 text-[#c9a45c]">📍</span>
                <span className="leading-relaxed">
                  Lohajar, Khotta Bazar, Hata-Pipraich Road, Gorakhpur (U.P.)
                </span>
              </li>
              <li className="flex gap-2 items-center">
                <span className="text-[#c9a45c]">📞</span>
                <span>+917235830554</span>
              </li>
              <li className="mt-2 leading-relaxed">
                <span className="text-white/60 block text-xs mb-1">Managing Director:</span>
                <span className="font-semibold">Er. Swatantra Prakash Singh</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Get Directions */}
          <div>
            <h3 className="mb-5 flex items-center gap-2 font-['Cormorant_SC',serif] text-lg font-semibold tracking-widest text-[#d9b25f]">
              GET DIRECTIONS
              <span className="text-[10px] opacity-70">⸻◆⸻</span>
            </h3>
            <p className="mb-5 text-sm leading-relaxed text-white/80">
              Easily accessible on Hata-Pipraich Road, Gorakhpur.
            </p>
            <a
              href="https://maps.google.com/?q=Kalash+Vatika+Resort+Gorakhpur" // Replace with actual Google Maps link
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-full border border-[#c9a45c] bg-gradient-to-b from-[#d4b46a] to-[#a88245] px-6 py-2 text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5"
            >
              Directions
            </a>
          </div>
        </div>

        {/* Bottom Section: Copyright & Legal */}
        <div className="mt-12 flex flex-col items-center justify-between border-t border-white/20 pt-6 text-xs text-white/60 sm:flex-row">
          <p>© 2026 Kalash Vatika Resort, Gorakhpur. All rights reserved.</p>
          <div className="mt-4 flex gap-6 sm:mt-0">
            <a href="#" className="transition-colors hover:text-[#d9b25f]">Privacy Policy</a>
            <a href="#" className="transition-colors hover:text-[#d9b25f]">Terms & Conditions</a>
          </div>
        </div>
        
      </div>
    </footer>
  );
}