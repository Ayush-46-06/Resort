import { useEffect, useState } from "react";
import { EDUCATION_SERVICES, makeWhatsAppLink } from "../data/resortData";
import { api } from "../lib/api";
import Reveal from "./Reveal";

const SPOTLIGHTS = [
  {
    title: "Library & Study Centre",
    tag: "Quiet Study Space",
    image: "/images/services/study-library.jpg",
    caption: "Peaceful reading space with high-speed Wi-Fi and comfortable desks.",
  },
  {
    title: "Fire & Industrial Safety",
    tag: "Open Drill Grounds",
    image: "/images/services/safety-training.jpg",
    caption: "Ideal open lawn for fire safety drills and industrial awareness sessions.",
  },
  {
    title: "Seminar & Training Halls",
    tag: "AC & AV Ready",
    image: "/images/services/seminar-hall.jpg",
    caption: "Climate-controlled halls with AV support and 24×7 generator backup.",
  },
];

export default function AcademySection() {
  const [selectedCat, setSelectedCat] = useState("All");
  const [items, setItems] = useState(EDUCATION_SERVICES);

  useEffect(() => {
    let active = true;
    api
      .getCatalog()
      .then((res) => {
        if (active && Array.isArray(res.educationServices) && res.educationServices.length > 0) {
          setItems(res.educationServices);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Dynamically generate filter pills straight from MongoDB Additional Services
  const categories = [
    "All",
    ...Array.from(
      new Set(items.map((item) => (item.category || "").trim()).filter(Boolean))
    ),
  ];

  const activeCategory = categories.includes(selectedCat) ? selectedCat : "All";
  const filtered =
    activeCategory === "All"
      ? items
      : items.filter((item) => (item.category || "").trim() === activeCategory);

  return (
    <section
      id="academy"
      className="relative w-full overflow-hidden scroll-mt-20 bg-gradient-to-b from-[#1a080b] via-[#340a10] to-[#19070a] px-[4vw] py-22 text-white sm:py-26"
    >
      {/* Background texture + ambient radial golds */}
      <div
        aria-hidden="true"
        className="royal-pattern-overlay pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-24 h-80 w-80 rounded-full bg-[#d9b25f]/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-24 h-96 w-96 rounded-full bg-[#a88245]/14 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Heading */}
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="font-['Kaushan_Script',cursive] text-4xl text-white drop-shadow sm:text-5xl lg:text-6xl">
            Education &amp; Training
          </h2>

          <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/80 sm:text-base">
            Alongside weddings, parties, and family celebrations, the same Kalash Vatika Resort
            is also available to book for schools, companies, and trainers hosting academic
            programs, study sessions, workshops, seminars, and safety awareness training.
          </p>
        </Reveal>

        {/* 3 Photorealistic Spotlight Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SPOTLIGHTS.map((card, idx) => (
            <Reveal key={card.title} delay={idx * 90} variant="scale">
              <div className="group gold-shimmer-card relative overflow-hidden rounded-3xl border border-[#d9b25f]/30 bg-black/40 shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#d9b25f]/75">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#19070a] via-black/25 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-[#f3d89b]/35 bg-black/55 px-3 py-1 font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-wider text-[#f3d89b] backdrop-blur-md">
                    {card.tag}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-['Cormorant_SC',serif] text-2xl font-bold tracking-wide text-[#ffe8b3]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 font-['Montserrat',sans-serif] text-xs leading-relaxed text-white/75">
                    {card.caption}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Dynamic Category Filter Pills */}
        <Reveal delay={120} className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`cursor-pointer rounded-full px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold tracking-wide transition-all duration-300 ${
                  active
                    ? "bg-gradient-to-br from-[#e2bf72] to-[#a87b39] text-[#241014] shadow-[0_8px_24px_rgba(217,178,95,0.35)]"
                    : "border border-white/20 bg-white/6 text-white/80 hover:border-[#d9b25f]/60 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </Reveal>

        {/* All Additional Services Cards */}
        <div
          key={activeCategory}
          className="animate-fade-slide-in mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {filtered.map((item, idx) => (
            <div
              key={item.id}
              className="group gold-shimmer-card relative flex flex-col justify-between rounded-2xl border border-[#d9b25f]/25 bg-white/[0.06] p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[#d9b25f]/70 hover:bg-white/[0.11] hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
            >
              {/* Gold Top Corner Accent */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 h-14 w-14 rounded-bl-full bg-gradient-to-bl from-[#d9b25f]/20 to-transparent"
              />

              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d9b25f]/40 bg-[#1e080c]/70 text-xl shadow-inner transition-transform duration-300 group-hover:scale-110">
                    {item.icon}
                  </span>
                  <span className="font-['Montserrat',sans-serif] text-[10px] font-bold tracking-[0.18em] text-[#f3d89b]/80">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mt-4 font-['Montserrat',sans-serif] text-sm font-bold leading-snug text-white transition-colors group-hover:text-[#ffe8b3]">
                  {item.title}
                </h3>

                <p className="mt-2 font-['Montserrat',sans-serif] text-xs leading-relaxed text-white/72">
                  {item.detail}
                </p>

                <ul className="mt-4 space-y-1.5">
                  {(item.features || item.highlights || []).map((feat) => (
                    <li
                      key={feat}
                      className="flex items-center gap-2 font-['Montserrat',sans-serif] text-[11px] text-[#f3d89b]/90"
                    >
                      <span className="h-1 w-1 rounded-full bg-[#d9b25f]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-white/10 pt-3">
                <a
                  href={makeWhatsAppLink(
                    `Hello Kalash Vatika Resort! I would like to book the resort for: ${item.title}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#f3d89b] transition-colors hover:text-white"
                >
                  <span>Book for This</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-0.5">
                    ↗
                  </span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Action Bar */}
        <Reveal delay={140} className="mt-12 text-center">
          <a
            href={makeWhatsAppLink(
              "Hello Kalash Vatika Resort! I would like to inquire about booking your resort for an educational program, seminar, study session, or safety training."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-royal-gold inline-flex items-center gap-2 rounded-full px-8 py-3.5 font-['Montserrat',sans-serif] text-sm font-semibold text-white shadow-[0_12px_32px_rgba(201,164,92,0.35)]"
          >
            <span>Book the Resort for Training or Study</span>
            <span>↗</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
