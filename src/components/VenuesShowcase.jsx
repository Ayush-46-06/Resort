import { useEffect, useState } from "react";
import { VENUE_SPACES, makeWhatsAppLink } from "../data/resortData";
import { api } from "../lib/api";
import Reveal from "./Reveal";

export default function VenuesShowcase() {
  const [spaces, setSpaces] = useState(VENUE_SPACES);
  const [activeId, setActiveId] = useState(VENUE_SPACES[0].id);

  useEffect(() => {
    let active = true;
    api
      .getCatalog()
      .then((res) => {
        if (active && Array.isArray(res.spaces) && res.spaces.length > 0) {
          setSpaces(res.spaces);
          setActiveId((prev) =>
            res.spaces.some((s) => s.id === prev) ? prev : res.spaces[0].id
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeVenue = spaces.find((v) => v.id === activeId) || spaces[0] || VENUE_SPACES[0];

  return (
    <section
      id="venues"
      className="relative w-full overflow-hidden scroll-mt-20 bg-gradient-to-b from-[#f4ead9] via-[#fcf7ee] to-[#fffaf2] px-[4vw] py-20 text-[#2c1518] sm:py-24"
    >
      {/* Hidden smooth-scroll anchor targets so navbar / hero links land precisely */}
      <span id="weddings" className="absolute -top-24" aria-hidden="true" />
      <span id="pool" className="absolute -top-24" aria-hidden="true" />
      <span id="halls" className="absolute -top-24" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="font-['Kaushan_Script',cursive] text-4xl text-[#58111A] sm:text-5xl lg:text-6xl">
            Spaces Inside Kalash Vatika
          </h2>
          <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-[#5c4245] sm:text-base">
            Take a quick look at every area available inside our single resort — wedding lawns,
            swimming pool, AC &amp; VVIP halls, green gardens, beauty parlour, and seminar / study
            spaces.
          </p>
        </Reveal>

        {/* Interactive Pill Selector */}
        <Reveal delay={80} className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
          {spaces.map((venue) => {
            const active = venue.id === activeId;
            return (
              <button
                key={venue.id}
                type="button"
                onClick={() => setActiveId(venue.id)}
                className={`cursor-pointer rounded-full px-4 py-2.5 font-['Montserrat',sans-serif] text-xs font-semibold tracking-wide transition-all duration-300 sm:text-sm ${
                  active
                    ? "bg-[#58111A] text-[#f7df9d] shadow-[0_10px_26px_rgba(88,17,26,0.28)] scale-[1.03]"
                    : "border border-[#d9c49d] bg-white/90 text-[#4a2b2f] hover:border-[#c9a45c] hover:text-[#58111A]"
                }`}
              >
                {venue.label}
              </button>
            );
          })}
        </Reveal>

        {/* Spotlight Split Panel */}
        <Reveal delay={140} className="mt-10">
          <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] border border-[#e0cea8] bg-white shadow-[0_26px_70px_rgba(88,17,26,0.12)] lg:grid-cols-[1.18fr_1fr]">
            {/* Image Stage with Smooth Crossfade */}
            <div className="relative min-h-[300px] overflow-hidden bg-[#1a0b0e] sm:min-h-[420px] lg:min-h-[480px]">
              {spaces.map((v) => {
                const isActive = v.id === activeId;
                return (
                  <img
                    key={v.id}
                    src={v.image}
                    alt={v.title}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                      isActive
                        ? "opacity-100 scale-100"
                        : "pointer-events-none opacity-0 scale-105"
                    }`}
                  />
                );
              })}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

              {/* Bottom Glass Stats Bar */}
              <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/20 bg-black/50 p-3 backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:gap-3 sm:p-4">
                {activeVenue.stats.map((st) => (
                  <div key={st.label} className="text-center">
                    <span className="block font-['Montserrat',sans-serif] text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#f3d89b]">
                      {st.label}
                    </span>
                    <span className="mt-0.5 block font-['Cormorant_SC',serif] text-sm font-bold text-white sm:text-lg">
                      {st.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Info Column */}
            <div
              key={activeVenue.id}
              className="animate-fade-slide-in flex flex-col justify-between p-6 sm:p-9 lg:p-10"
            >
              <div>
                <span className="inline-flex items-center gap-2 font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8a6530]">
                  <span className="h-px w-6 bg-[#c9a45c]" />
                  {activeVenue.eyebrow}
                </span>

                <h3 className="mt-3 font-['Cormorant_SC',serif] text-3xl font-bold leading-tight text-[#58111A] sm:text-4xl">
                  {activeVenue.title}
                </h3>

                <p className="mt-4 font-['Montserrat',sans-serif] text-sm leading-relaxed text-[#573e41]">
                  {activeVenue.description}
                </p>

                <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                  {activeVenue.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-center gap-2.5 rounded-xl border border-[#efe2c8] bg-[#fdfaf3] px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs font-medium text-[#361d21]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#58111A] text-[10px] text-[#f3d89b]">
                        ✓
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={makeWhatsAppLink(
                    `Hello Kalash Vatika Resort! I would like to visit / book the ${activeVenue.title}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-gold rounded-full px-6 py-3 font-['Montserrat',sans-serif] text-xs font-semibold tracking-wide text-white"
                >
                  {activeVenue.ctaLabel} ↗
                </a>
                <a
                  href="#book"
                  className="rounded-full border border-[#58111A]/25 px-5 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] transition-colors hover:bg-[#58111A] hover:text-white"
                >
                  Check Availability
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
