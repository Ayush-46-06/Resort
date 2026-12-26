import { useEffect, useMemo, useState } from "react";
import {
  EDUCATION_SERVICES,
  MAJOR_SERVICES,
  SERVICE_THEMES,
  makeWhatsAppLink,
} from "../data/resortData";
import { api } from "../lib/api";
import Reveal from "./Reveal";

const THEME_ICONS = {
  weddings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
      <circle cx="9" cy="14" r="5" />
      <circle cx="15.5" cy="14" r="5" />
      <path d="M12.2 6.5 14 4h-3.6l1.8 2.5Z" />
    </svg>
  ),
  social: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
      <path d="M8 22h8M12 15v7M6 3h12l-1.5 7.5a4.5 4.5 0 0 1-9 0L6 3Z" />
      <path d="M7.5 7h9" />
    </svg>
  ),
  corporate: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
      <rect x="3" y="4" width="18" height="11" rx="1.5" />
      <path d="M7 11l3-3 2.5 2L17 6.5M12 15v5M8 20h8" />
    </svg>
  ),
  private: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="3.5" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.5a3.5 3.5 0 0 1 0 6.8" />
    </svg>
  ),
  infrastructure: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
      <path d="M12 2 4 5v6c0 5.2 3.4 9.9 8 11 4.6-1.1 8-5.8 8-11V5l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  education: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
    </svg>
  ),
};

const FALLBACK_UNIFIED = [
  ...MAJOR_SERVICES.map((s) => ({
    ...s,
    themeId: s.categoryId,
    groupType: "major",
    groupLabel: "Major Service",
  })),
  ...EDUCATION_SERVICES.map((s) => ({
    ...s,
    themeId: "education",
    categoryId: "education",
    groupType: "additional",
    groupLabel: "Additional Service",
    highlights: s.features,
    image:
      s.image ||
      (s.category === "Safety"
        ? "/images/services/safety-training.jpg"
        : s.category === "Academic"
        ? "/images/services/study-library.jpg"
        : "/images/services/seminar-hall.jpg"),
    capacity: s.category,
  })),
];

function CornerOrnament({ position }) {
  const posClasses = {
    tl: "top-3 left-3 border-t-2 border-l-2 rounded-tl-md",
    tr: "top-3 right-3 border-t-2 border-r-2 rounded-tr-md",
    bl: "bottom-3 left-3 border-b-2 border-l-2 rounded-bl-md",
    br: "bottom-3 right-3 border-b-2 border-r-2 rounded-br-md",
  };
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute h-6 w-6 border-[#d9b25f]/55 ${posClasses[position]}`}
    />
  );
}

/**
 * Balanced magazine grid span helper so there are zero awkward empty holes!
 * Works inside a `lg:grid-cols-6` container.
 */
function getBentoSpan(total, idx) {
  if (total === 5) {
    return idx < 2 ? "lg:col-span-3" : "lg:col-span-2";
  }
  if (total === 4) {
    return "lg:col-span-3";
  }
  if (total === 2) {
    return "lg:col-span-3";
  }
  if (total === 1) {
    return "lg:col-span-6";
  }
  return "lg:col-span-2";
}

export default function ServicesSection() {
  const [themes, setThemes] = useState(SERVICE_THEMES);
  const [allServices, setAllServices] = useState(FALLBACK_UNIFIED);
  const [activeThemeId, setActiveThemeId] = useState("weddings");
  const [viewMode, setViewMode] = useState("theme"); // "theme" | "major" | "all"
  const [searchQuery, setSearchQuery] = useState("");
  const [detailItem, setDetailItem] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getCatalog()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.themes) && res.themes.length > 0) {
          setThemes(res.themes);
          setActiveThemeId((prev) =>
            res.themes.some((t) => t.id === prev) ? prev : res.themes[0].id
          );
        }
        if (Array.isArray(res.services) && res.services.length > 0) {
          setAllServices(
            res.services.map((s) => ({
              ...s,
              groupLabel: s.groupType === "additional" ? "Additional Service" : "Major Service",
              highlights: s.highlights || s.features || [],
            }))
          );
        }
      })
      .catch(() => {
        // Keep local fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!detailItem) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setDetailItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailItem]);

  const selectedTheme =
    themes.find((cat) => cat.id === activeThemeId) || themes[0] || SERVICE_THEMES[0];

  const majorCount = allServices.filter((s) => s.groupType === "major").length;
  const totalCount = allServices.length;

  const displayedServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allServices;

    if (q) {
      return list.filter(
        (item) =>
          (item.title || "").toLowerCase().includes(q) ||
          (item.detail || "").toLowerCase().includes(q) ||
          (item.groupLabel || "").toLowerCase().includes(q)
      );
    }

    if (viewMode === "theme") {
      return list.filter((item) => (item.themeId || item.categoryId) === activeThemeId);
    }
    if (viewMode === "major") {
      return list.filter((item) => item.groupType === "major");
    }
    return list;
  }, [allServices, activeThemeId, viewMode, searchQuery]);

  const handleSelectTheme = (id) => {
    setSearchQuery("");
    setViewMode("theme");
    setActiveThemeId(id);
    document
      .getElementById("services-directory")
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <section
      id="services"
      className="relative w-full overflow-hidden scroll-mt-20 bg-gradient-to-b from-[#fffaf1] via-[#f9f1e2] to-[#f4ead9] px-[4vw] py-20 text-[#2c1518] sm:py-24"
    >
      {/* Subtle heritage dot texture + warm ambient glow */}
      <div
        aria-hidden="true"
        className="royal-pattern-light pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-20 h-[460px] w-[min(92vw,980px)] -translate-x-1/2 rounded-full bg-[#d9b25f]/18 blur-[130px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Heading */}
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="font-['Kaushan_Script',cursive] text-4xl text-[#58111A] sm:text-5xl lg:text-6xl">
            Our Major Services
          </h2>

          <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-[#5c4245] sm:text-base">
            From weddings, receptions, and pool parties to AC halls, catering, parking, and
            education &amp; safety training — every service is available right here when you book
            Kalash Vatika Resort.
          </p>
        </Reveal>

        {/* Arched Theme Classification Cards */}
        <div className="mt-14 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((theme, idx) => {
            const isSelected = viewMode === "theme" && !searchQuery && activeThemeId === theme.id;

            return (
              <Reveal key={theme.id} delay={idx * 65} variant="scale">
                <button
                  type="button"
                  onClick={() => handleSelectTheme(theme.id)}
                  className={`group gold-shimmer-card flex h-full w-full cursor-pointer flex-col items-center rounded-3xl p-3 pb-6 text-center transition-all duration-400 focus:outline-none ${
                    isSelected
                      ? "bg-white shadow-[0_24px_55px_rgba(88,17,26,0.16)] ring-2 ring-[#c9a45c] -translate-y-1"
                      : "bg-white/60 shadow-[0_10px_26px_rgba(88,17,26,0.06)] hover:-translate-y-1.5 hover:bg-white hover:shadow-[0_20px_44px_rgba(88,17,26,0.12)]"
                  }`}
                >
                  {/* Arched Photo Frame */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-[110px] rounded-b-2xl shadow-md">
                    <img
                      src={theme.image}
                      alt={theme.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
                    <span className="absolute bottom-11 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#f3d89b]/35 bg-black/60 px-3 py-1 font-['Montserrat',sans-serif] text-[10px] font-semibold tracking-wider text-[#f3d89b] backdrop-blur-md">
                      {theme.badge}
                    </span>
                  </div>

                  {/* Overlapping Maroon Circular Medallion */}
                  <div className="relative z-10 -mt-9 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border-4 border-[#fbf6ec] bg-gradient-to-br from-[#6d1621] to-[#490c14] text-[#f3d89b] shadow-lg transition-transform duration-400 group-hover:scale-110 group-hover:rotate-3">
                    {THEME_ICONS[theme.iconKey || theme.id] || THEME_ICONS.weddings}
                  </div>

                  <h3 className="mt-3.5 font-['Cormorant_SC',serif] text-2xl font-bold tracking-wide text-[#58111A]">
                    {theme.title}
                  </h3>

                  <p className="mt-1.5 max-w-xs font-['Montserrat',sans-serif] text-xs leading-relaxed text-[#5e4648] sm:text-sm">
                    {theme.tagline}
                  </p>

                  <span
                    className={`mt-auto inline-flex items-center gap-1.5 pt-4 font-['Montserrat',sans-serif] text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                      isSelected
                        ? "text-[#9c6f2e]"
                        : "text-[#58111A]/75 group-hover:text-[#9c6f2e]"
                    }`}
                  >
                    <span>{isSelected ? "Viewing Below" : "Explore Facilities"}</span>
                    <span className="transition-transform duration-300 group-hover:translate-y-0.5">
                      ↓
                    </span>
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>

        {/* ============================================================
            UPGRADED ROYAL MAROON & GOLD EDITORIAL SHOWCASE PANEL
           ============================================================ */}
        <Reveal delay={100} className="mt-16">
          <div
            id="services-directory"
            className="relative scroll-mt-24 overflow-hidden rounded-[2rem] border border-[#d9b25f]/45 bg-gradient-to-br from-[#2d070c] via-[#4a0d15] to-[#1d0508] p-6 text-white shadow-[0_32px_90px_rgba(32,6,10,0.42)] sm:p-9 lg:p-11"
          >
            {/* Ornamental Royal Frame Corners */}
            <CornerOrnament position="tl" />
            <CornerOrnament position="tr" />
            <CornerOrnament position="bl" />
            <CornerOrnament position="br" />

            {/* Ambient Gold Pattern & Candlelight Glow */}
            <div
              aria-hidden="true"
              className="royal-pattern-overlay pointer-events-none absolute inset-0 opacity-35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[min(90%,720px)] -translate-x-1/2 rounded-full bg-[#d9b25f]/20 blur-[120px]"
            />

            {/* Header Row */}
            <div className="relative z-10 flex flex-col gap-5 border-b border-[#d9b25f]/25 pb-6 lg:flex-row lg:items-end lg:justify-between lg:gap-6 lg:pb-7">
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center gap-2.5 text-[#f3d89b] lg:justify-start">
                  <span className="hidden h-px w-8 bg-[#d9b25f]/65 sm:inline-block" />
                  <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] sm:text-[10.5px] sm:tracking-[0.26em]">
                    {searchQuery.trim()
                      ? `Search Results • ${displayedServices.length} Found`
                      : viewMode === "all"
                      ? `All ${totalCount} Services`
                      : viewMode === "major"
                      ? `${majorCount} Major Services`
                      : `${selectedTheme.badge || "Curated"} • Collection`}
                  </p>
                </div>
                <h3 className="mt-1.5 font-['Cormorant_SC',serif] text-[1.85rem] font-bold leading-tight tracking-wide text-[#fff6e6] sm:text-4xl lg:text-[2.65rem]">
                  {searchQuery.trim()
                    ? `Matching “${searchQuery.trim()}”`
                    : viewMode === "all"
                    ? "All Major & Additional Services"
                    : viewMode === "major"
                    ? `All ${majorCount} Major Services`
                    : selectedTheme.title}
                </h3>
                {!searchQuery.trim() && viewMode === "theme" && (
                  <p className="mx-auto mt-1.5 max-w-xl font-['Montserrat',sans-serif] text-xs leading-relaxed text-white/75 sm:text-sm lg:mx-0">
                    {selectedTheme.tagline}
                  </p>
                )}
              </div>

              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                {/* Dark Glass Search Input */}
                <div className="relative w-full sm:w-52">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#f3d89b]"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                  </svg>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search services..."
                    aria-label="Search resort and training services"
                    className="w-full rounded-full border border-[#d9b25f]/40 bg-black/30 py-2.5 pl-9 pr-4 font-['Montserrat',sans-serif] text-xs text-white placeholder-white/55 backdrop-blur-md outline-none transition-all focus:border-[#f3d89b] focus:bg-black/45 focus:ring-2 focus:ring-[#d9b25f]/30"
                  />
                </div>

                {/* Evenly-Filled Gold Segmented View Toggle */}
                <div className="grid w-full grid-cols-3 rounded-full border border-[#d9b25f]/35 bg-black/30 p-1 backdrop-blur-md sm:inline-flex sm:w-auto">
                  {[
                    { id: "theme", label: "By Theme" },
                    { id: "major", label: `${majorCount} Major` },
                    { id: "all", label: `All ${totalCount}` },
                  ].map((tab) => {
                    const active = !searchQuery && viewMode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setViewMode(tab.id);
                        }}
                        className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-center font-['Montserrat',sans-serif] text-[11px] font-semibold tracking-wide transition-all duration-300 sm:px-3.5 ${
                          active
                            ? "bg-gradient-to-r from-[#e6c478] to-[#b8893f] text-[#240a0e] shadow-[0_4px_16px_rgba(217,178,95,0.4)]"
                            : "text-white/80 hover:text-[#f3d89b]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Theme Quick-Jump Pills: sleek horizontal swipe strip on mobile, wrapped on tablet+ */}
            {!searchQuery.trim() && viewMode === "theme" && (
              <div className="relative z-10 -mx-2 mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-2 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
                {themes.map((t) => {
                  const active = t.id === activeThemeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveThemeId(t.id)}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 font-['Montserrat',sans-serif] text-[10px] font-semibold tracking-wide transition-all duration-300 sm:text-[10.5px] ${
                        active
                          ? "border-[#f3d89b] bg-[#d9b25f]/25 text-[#ffe8b3] shadow-[0_0_12px_rgba(217,178,95,0.2)]"
                          : "border-white/15 bg-white/[0.04] text-white/70 hover:border-[#d9b25f]/45 hover:text-white"
                      }`}
                    >
                      {t.title}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Balanced Magazine Photo-Card Grid (Zero Empty Gaps!) */}
            {displayedServices.length === 0 ? (
              <div className="relative z-10 py-14 text-center">
                <p className="font-['Kaushan_Script',cursive] text-3xl text-[#ffe8b3]">
                  No matching services found
                </p>
                <p className="mt-2 font-['Montserrat',sans-serif] text-xs text-white/70">
                  Try searching for “wedding”, “pool”, “safety”, “library”, or “parking”.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="btn-royal-gold mt-5 cursor-pointer rounded-full px-5 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div
                key={`${viewMode}-${activeThemeId}-${searchQuery}`}
                className="animate-fade-slide-in relative z-10 mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6"
              >
                {displayedServices.map((service, idx) => {
                  const spanClass = getBentoSpan(displayedServices.length, idx);
                  const isFeatured = displayedServices.length === 5 && idx < 2;

                  return (
                    <article
                      key={service.id}
                      className={`group gold-shimmer-card relative flex flex-col overflow-hidden rounded-2xl border border-[#d9b25f]/30 bg-[#1a0508]/70 shadow-[0_18px_40px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-400 hover:-translate-y-1.5 hover:border-[#f3d89b]/80 hover:shadow-[0_24px_55px_rgba(0,0,0,0.6)] ${spanClass}`}
                    >
                      {/* Full-Bleed Atmospheric Photo Header */}
                      <div
                        className={`relative w-full overflow-hidden ${
                          isFeatured ? "aspect-[16/9]" : "aspect-[16/10]"
                        }`}
                      >
                        <img
                          src={service.image}
                          alt={service.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1a0508] via-[#1a0508]/35 to-black/15" />

                        {/* Top Floating Index & Capacity Pills */}
                        <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f3d89b]/45 bg-black/55 px-3 py-1 font-['Montserrat',sans-serif] text-[10px] font-bold uppercase tracking-[0.16em] text-[#f3d89b] backdrop-blur-md">
                            {service.groupType === "additional"
                              ? `ADD • ${String(idx + 1).padStart(2, "0")}`
                              : `NO. ${String(idx + 1).padStart(2, "0")}`}
                          </span>
                          <span className="rounded-full border border-white/20 bg-black/50 px-2.5 py-1 font-['Montserrat',sans-serif] text-[9.5px] font-medium text-white/90 backdrop-blur-md">
                            {service.capacity}
                          </span>
                        </div>

                        {/* Title Anchored Over Rich Dark Vignette */}
                        <div className="absolute inset-x-4 bottom-3.5">
                          <h4
                            className={`font-['Cormorant_SC',serif] font-bold leading-tight tracking-wide text-[#fff6e6] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] transition-colors group-hover:text-[#ffe4a0] ${
                              isFeatured ? "text-2xl sm:text-[1.7rem]" : "text-xl sm:text-[1.35rem]"
                            }`}
                          >
                            {service.title}
                          </h4>
                        </div>
                      </div>

                      {/* Rich Maroon Body */}
                      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                        <div>
                          <p className="font-['Montserrat',sans-serif] text-xs leading-relaxed text-white/78">
                            {service.detail}
                          </p>

                          {service.highlights && (
                            <div className="mt-3.5 flex flex-wrap gap-1.5">
                              {service.highlights.slice(0, isFeatured ? 3 : 2).map((tag) => (
                                <span
                                  key={tag}
                                  className="inline-flex items-center gap-1 rounded-full border border-[#d9b25f]/30 bg-[#d9b25f]/10 px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-medium text-[#f5dda0]"
                                >
                                  <span className="text-[8px]">◆</span>
                                  <span>{tag}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Sleek Action Footer */}
                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#d9b25f]/20 pt-3.5">
                          <button
                            type="button"
                            onClick={() => setDetailItem(service)}
                            className="cursor-pointer font-['Montserrat',sans-serif] text-[11px] font-semibold tracking-wide text-[#f3d89b] underline decoration-[#d9b25f]/60 underline-offset-4 transition-colors hover:text-white"
                          >
                            Quick View
                          </button>

                          <a
                            href={makeWhatsAppLink(
                              `Hello Kalash Vatika Resort! I would like to book the resort for: ${service.title}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-royal-gold inline-flex items-center gap-1 rounded-full px-4 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-white"
                          >
                            <span>Inquire</span>
                            <span>↗</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </Reveal>
      </div>

      {/* Quick View Service Detail Modal */}
      {detailItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={detailItem.title}
          onClick={() => setDetailItem(null)}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#d9b25f]/55 bg-gradient-to-b from-[#34090f] to-[#1c0508] text-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setDetailItem(null)}
              aria-label="Close service details"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d9b25f]/50 bg-black/55 text-[#f3d89b] backdrop-blur-md transition-colors hover:bg-[#d9b25f] hover:text-[#240a0e]"
            >
              ✕
            </button>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1a0b0e]">
              <img
                src={detailItem.image}
                alt={detailItem.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#34090f] via-black/25 to-transparent" />
              <div className="absolute bottom-4 left-5 right-14">
                <span className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f3d89b]">
                  {detailItem.groupLabel || (detailItem.groupType === "additional" ? "Additional Service" : "Major Service")} • {detailItem.capacity}
                </span>
                <h3 className="mt-1 font-['Cormorant_SC',serif] text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {detailItem.title}
                </h3>
              </div>
            </div>

            <div className="p-6">
              <p className="font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/82">
                {detailItem.detail}
              </p>

              {detailItem.highlights && (
                <div className="mt-5">
                  <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f3d89b]">
                    Included Highlights
                  </p>
                  <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {detailItem.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2 rounded-xl border border-[#d9b25f]/30 bg-white/[0.06] px-3 py-2 font-['Montserrat',sans-serif] text-xs font-medium text-[#fff4de]"
                      >
                        <span className="text-[#f3d89b]">◆</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={makeWhatsAppLink(
                    `Hello Kalash Vatika Resort! I would like to inquire about "${detailItem.title}". Please share availability and pricing details.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-gold flex-1 rounded-full px-5 py-3 text-center font-['Montserrat',sans-serif] text-xs font-semibold text-white"
                >
                  Inquire on WhatsApp ↗
                </a>
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  className="cursor-pointer rounded-full border border-white/30 px-5 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-white transition-colors hover:border-[#f3d89b] hover:text-[#f3d89b]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
