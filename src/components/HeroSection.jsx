import { useCallback, useEffect, useState } from "react";
import { DEFAULT_HERO_SLIDES } from "../data/heroSlides";
import { api } from "../lib/api";

const SLIDE_INTERVAL_MS = 5500;

const PARTICLES = [
  { left: "10%", top: "24%", size: 4, delay: "0s", duration: "7s" },
  { left: "26%", top: "68%", size: 3, delay: "1.4s", duration: "9s" },
  { left: "42%", top: "30%", size: 5, delay: "0.8s", duration: "8s" },
  { left: "56%", top: "74%", size: 3, delay: "2.2s", duration: "6.5s" },
  { left: "70%", top: "22%", size: 4, delay: "1.1s", duration: "8.5s" },
  { left: "34%", top: "82%", size: 4, delay: "2.8s", duration: "7.5s" },
  { left: "18%", top: "48%", size: 3, delay: "1.9s", duration: "9.5s" },
  { left: "62%", top: "44%", size: 3, delay: "0.4s", duration: "7.8s" },
];

function getWrappedOffset(index, activeIndex, total) {
  let offset = (index - activeIndex + total) % total;
  if (offset > Math.floor(total / 2)) {
    offset -= total;
  }
  return offset;
}

export default function HeroSection() {
  const [slides, setSlides] = useState(DEFAULT_HERO_SLIDES);
  const [slideState, setSlideState] = useState({
    activeIndex: 0,
    prevIndex: 0,
  });
  const [isHoverPaused, setIsHoverPaused] = useState(false);

  // Fetch live hero slides from backend API
  useEffect(() => {
    let active = true;
    api
      .getHeroSlides()
      .then((res) => {
        if (active && Array.isArray(res.slides) && res.slides.length > 0) {
          setSlides(res.slides);
          setSlideState({ activeIndex: 0, prevIndex: 0 });
        }
      })
      .catch(() => {
        // Keep default slides if backend unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const totalSlides = slides.length;
  const safeActive = Math.min(slideState.activeIndex, Math.max(0, totalSlides - 1));
  const safePrev = Math.min(slideState.prevIndex, Math.max(0, totalSlides - 1));
  const activeScene = slides[safeActive] || DEFAULT_HERO_SLIDES[0];

  const selectScene = useCallback(
    (index) => {
      setSlideState((prev) => {
        const nextIndex = ((index % totalSlides) + totalSlides) % totalSlides;
        if (nextIndex === prev.activeIndex) return prev;
        return {
          activeIndex: nextIndex,
          prevIndex: prev.activeIndex,
        };
      });
    },
    [totalSlides]
  );

  useEffect(() => {
    if (isHoverPaused || totalSlides <= 1) return undefined;

    const timer = setInterval(() => {
      setSlideState((prev) => ({
        activeIndex: (prev.activeIndex + 1) % totalSlides,
        prevIndex: prev.activeIndex,
      }));
    }, SLIDE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isHoverPaused, totalSlides, safeActive]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      selectScene(safeActive + 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectScene(safeActive - 1);
    }
  };

  return (
    <section
      id="home"
      aria-label="Kalash Vatika Resort Services Showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative flex min-h-screen h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#14080a] text-white outline-none select-none"
    >
      {/* Background Cinematic Slides with Crossfade + Ken Burns Motion */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {slides.map((scene, idx) => {
          const isActive = idx === safeActive;
          return (
            <div
              key={scene.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                isActive ? "opacity-100 z-[1]" : "opacity-0 z-0"
              }`}
            >
              <img
                src={scene.image}
                alt={`${scene.title} at Kalash Vatika Resort`}
                className="h-full w-full object-cover object-center animate-ken-burns"
                style={{ animationDelay: `${idx * -3}s` }}
              />
            </div>
          );
        })}

        {/* Multi-layer editorial scrims */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#120609]/88 via-[#18090c]/50 to-[#120609]/40" />
        <div className="absolute inset-0 z-[2] bg-gradient-to-b from-black/55 via-transparent to-black/82" />

        {/* Subtle warm floating embers */}
        <div className="absolute inset-0 z-[3] overflow-hidden">
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#f5cf7f]/70 blur-[1px]"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animation: `floatEmber ${p.duration} ease-in-out ${p.delay} infinite`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-center px-[5vw] pt-20 pb-24 sm:pb-28 md:pr-[24rem] lg:pr-[28rem]">
        <div key={activeScene.id} className="max-w-xl">
          {/* Glassmorphic Service Pill */}
          <div
            className="animate-hero-reveal inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 p-1 pr-4 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.25)]"
            style={{ animationDelay: "0ms" }}
          >
            <span className="rounded-full bg-gradient-to-r from-[#f7df9d] to-[#d9b25f] px-3 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-bold uppercase tracking-wider text-[#241014]">
              {activeScene.badgeLabel}
            </span>
            <span className="font-['Montserrat',sans-serif] text-xs font-medium tracking-wide text-white/95 sm:text-sm">
              {activeScene.badgeText}
            </span>
          </div>

          {/* Expressive Script Display Headline */}
          <h1
            className="animate-hero-reveal mt-6 font-['Kaushan_Script',cursive] text-4xl leading-[1.14] tracking-wide text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.55)] sm:text-5xl lg:text-[3.9rem]"
            style={{ animationDelay: "90ms" }}
          >
            {activeScene.headline}
          </h1>

          {/* Supporting Description */}
          <p
            className="animate-hero-reveal mt-5 max-w-lg font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/88 drop-shadow sm:text-base"
            style={{ animationDelay: "180ms" }}
          >
            {activeScene.description}
          </p>

          {/* CTA Buttons */}
          <div
            className="animate-hero-reveal mt-8 flex flex-wrap items-center gap-4"
            style={{ animationDelay: "260ms" }}
          >
            <a
              href={activeScene.ctaHref}
              className="group btn-royal-gold inline-flex items-center gap-2.5 rounded-full px-6 py-3 font-['Montserrat',sans-serif] text-sm font-semibold text-white shadow-[0_10px_28px_rgba(201,164,92,0.38)]"
            >
              <span>{activeScene.ctaLabel}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </a>

            <a
              href="#book"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 font-['Montserrat',sans-serif] text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d9b25f]/75 hover:bg-white/20"
            >
              <span>Book Our Resort</span>
            </a>
          </div>

          {/* Single-Resort Assurance Strip */}
          <div
            className="animate-hero-reveal mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium tracking-[0.18em] text-[#f3d89b]/90"
            style={{ animationDelay: "340ms" }}
          >
            <span className="inline-flex items-center gap-2 font-['Cormorant_SC',serif] text-sm">
              <span className="h-px w-6 bg-[#d9b25f]/65" />
              KALASH VATIKA RESORT
            </span>
            <span className="inline-flex items-center gap-2 font-['Cormorant_SC',serif] text-sm">
              <span className="h-1 w-1 rounded-full bg-[#d9b25f]" />
              ALL 25 SERVICES AT ONE VENUE
            </span>
          </div>
        </div>

        {/* Mobile Horizontal Service Thumbnails */}
        <div className="mt-8 flex items-center gap-3 overflow-x-auto pb-2 md:hidden">
          {slides.map((scene, idx) => {
            const isActive = idx === safeActive;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => selectScene(idx)}
                className={`flex shrink-0 items-center gap-2.5 rounded-full border p-1 pr-3.5 backdrop-blur-md transition-all duration-300 ${
                  isActive
                    ? "border-[#d9b25f] bg-white/20 shadow-[0_0_16px_rgba(217,178,95,0.35)]"
                    : "border-white/20 bg-black/35 opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={scene.image}
                  alt={scene.title}
                  className="h-9 w-9 rounded-full object-cover"
                />
                <span className="font-['Montserrat',sans-serif] text-xs font-medium text-white">
                  {scene.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <a
        href="#book"
        aria-label="Scroll to booking bar"
        className="animate-scroll-cue absolute bottom-16 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-white/75 transition-colors hover:text-[#f3d89b] md:flex"
      >
        <span className="font-['Montserrat',sans-serif] text-[9px] font-semibold uppercase tracking-[0.28em]">
          Scroll
        </span>
        <span className="flex h-6 w-4 justify-center rounded-full border border-white/40 p-0.5">
          <span className="h-1.5 w-1 rounded-full bg-[#f3d89b]" />
        </span>
      </a>

      {/* Desktop Curved Orbital Service Arc (Right Side) */}
      <div
        aria-label="Services at Kalash Vatika Resort"
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
        className="pointer-events-none absolute inset-y-0 right-10 z-20 hidden w-80 md:block lg:right-14"
      >
        {slides.map((scene, idx) => {
          const offset = getWrappedOffset(idx, safeActive, totalSlides);
          const prevOffset = getWrappedOffset(idx, safePrev, totalSlides);
          const wrapped = Math.abs(offset - prevOffset) > 2;
          const isActive = offset === 0;
          if (Math.abs(offset) > 2 && totalSlides > 5) return null;

          const translateX = -(offset * offset) * 26;
          const scale = isActive ? 1.18 : Math.abs(offset) === 1 ? 0.86 : 0.72;
          const opacity = isActive ? 1 : Math.abs(offset) === 1 ? 0.92 : 0.76;

          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => selectScene(idx)}
              aria-label={`View service: ${scene.title} — ${scene.subtitle}`}
              aria-current={isActive ? "true" : undefined}
              className="group pointer-events-auto absolute right-0 top-1/2 flex cursor-pointer items-center focus:outline-none"
              style={{
                transform: `translate3d(${translateX}px, calc(-50% + ${offset} * clamp(76px, 11.6vh, 112px)), 0)`,
                opacity,
                zIndex: isActive ? 30 : 20 - Math.abs(offset),
                transition: wrapped
                  ? "opacity 450ms ease"
                  : "transform 750ms cubic-bezier(0.22, 1, 0.36, 1), opacity 450ms ease",
              }}
            >
              <div
                className={`mr-4 text-right transition-all duration-500 ${
                  isActive
                    ? "translate-x-0 opacity-100"
                    : "opacity-85 group-hover:-translate-x-1 group-hover:opacity-100"
                }`}
              >
                <div
                  className={`whitespace-nowrap font-['Kaushan_Script',cursive] tracking-wide text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] transition-colors duration-300 ${
                    isActive
                      ? "text-lg text-[#ffe8b3] lg:text-xl"
                      : "text-sm group-hover:text-[#ffe8b3] lg:text-base"
                  }`}
                >
                  {scene.title}
                </div>
                <div className="whitespace-nowrap font-['Montserrat',sans-serif] text-[11px] font-medium tracking-wide text-white/75 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                  {scene.subtitle}
                </div>
              </div>

              <div
                className={`relative shrink-0 rounded-full p-1 transition-all duration-500 ${
                  isActive
                    ? "border-2 border-white/90 bg-white/15 backdrop-blur-sm animate-ring-halo"
                    : "border border-white/35 bg-white/10 group-hover:border-[#d9b25f] group-hover:bg-white/20"
                }`}
                style={{
                  width: "clamp(84px, 7.6vw, 114px)",
                  height: "clamp(84px, 7.6vw, 114px)",
                  transform: `scale(${scale})`,
                  transition:
                    "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms ease",
                }}
              >
                <div className="h-full w-full overflow-hidden rounded-full">
                  <img
                    src={scene.image}
                    alt={scene.title}
                    className={`h-full w-full object-cover transition-transform duration-700 ${
                      isActive ? "scale-105" : "group-hover:scale-110"
                    }`}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Far-Right Vertical Pagination Dots */}
      <div
        aria-label="Service slide indicators"
        className="absolute right-3.5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex lg:right-5"
      >
        {slides.map((scene, idx) => {
          const isActive = idx === safeActive;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => selectScene(idx)}
              aria-label={`Go to ${scene.title}`}
              className={`cursor-pointer rounded-full transition-all duration-300 ${
                isActive
                  ? "h-3 w-3 bg-[#f3d89b] shadow-[0_0_12px_rgba(243,216,155,0.95)]"
                  : "h-2 w-2 bg-white/40 hover:scale-125 hover:bg-white/80"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
