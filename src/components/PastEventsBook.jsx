import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { EVENT_CATEGORIES, PAST_EVENTS } from "../data/pastEvents";
import { api } from "../lib/api";

export function EventLightbox({ lightbox, onClose, onSelectPhoto }) {
  useEffect(() => {
    if (!lightbox) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox, onClose]);

  if (!lightbox) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lightbox.event.title}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/20 bg-[#1a0b0e] text-white shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white transition-colors hover:border-[#d9b25f] hover:text-[#d9b25f]"
        >
          ✕
        </button>

        <div className="relative aspect-[16/10] w-full bg-black">
          <img
            src={lightbox.photos[lightbox.photoIdx].image}
            alt={lightbox.photos[lightbox.photoIdx].caption}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-5">
            <p className="font-['Montserrat',sans-serif] text-xs font-medium tracking-wider text-[#f3d89b]">
              {lightbox.event.category} • {lightbox.event.date} • {lightbox.event.guests}
            </p>
            <h3 className="mt-1 font-['Kaushan_Script',cursive] text-2xl text-white sm:text-3xl">
              {lightbox.event.title}
            </h3>
            <p className="mt-1 font-['Montserrat',sans-serif] text-xs text-white/80">
              {lightbox.photos[lightbox.photoIdx].caption}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            {lightbox.photos.map((photo, idx) => (
              <button
                key={photo.caption}
                type="button"
                onClick={() => onSelectPhoto(idx)}
                className={`h-14 w-20 overflow-hidden rounded-lg border-2 transition-all ${
                  idx === lightbox.photoIdx
                    ? "scale-105 border-[#d9b25f]"
                    : "border-white/20 opacity-65 hover:opacity-100"
                }`}
              >
                <img
                  src={photo.image}
                  alt={photo.caption}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          <a
            href="https://wa.me/917235830554"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-gradient-to-br from-[#d4b46a] to-[#a88245] px-5 py-2.5 font-['Montserrat',sans-serif] text-xs font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5"
          >
            Inquire Similar Event ↗
          </a>
        </div>
      </div>
    </div>
  );
}

function SpreadLeftPage({ event }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-l-2xl bg-[#1a0d10]">
      <img
        src={event.coverImage}
        alt={event.title}
        className="h-full w-full object-cover transition-transform duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/35" />

      <div className="absolute left-4 top-4 inline-flex items-center rounded-full border border-white/25 bg-black/45 px-3 py-1 backdrop-blur-md">
        <span className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-wider text-white">
          {event.category}
        </span>
      </div>

      <div className="absolute inset-x-4 bottom-4">
        <p className="font-['Montserrat',sans-serif] text-[11px] font-medium tracking-wider text-[#f3d89b]">
          {event.date} • {event.guests}
        </p>
        <p className="mt-0.5 font-['Cormorant_SC',serif] text-base font-semibold tracking-wide text-white sm:text-lg">
          {event.venue}
        </p>
      </div>

      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/45 to-transparent" />
    </div>
  );
}

function SpreadRightPage({ event, index, total, onOpenLightbox, isLight }) {
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-2xl p-4 text-[#2c1518] sm:p-6 ${
        isLight
          ? "border-y border-r border-[#e4d5bc] bg-[#fffdf8]"
          : "bg-[#faf5eb]"
      }`}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/15 to-transparent" />
      <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#c9a45c]/30" />

      <div className="relative z-10">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6530]">
          <span>Kalash Vatika Chronicle</span>
          <span>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>

        <h3 className="mt-2 font-['Kaushan_Script',cursive] text-xl leading-snug text-[#58111A] sm:text-2xl">
          {event.title}
        </h3>

        <p className="mt-2 line-clamp-3 font-['Montserrat',sans-serif] text-[11px] leading-relaxed text-[#4b3538] sm:text-xs">
          {event.story}
        </p>
      </div>

      <div className="relative z-10 my-2 grid grid-cols-2 gap-3 px-1">
        {event.snapshots.map((snap, idx) => (
          <button
            key={snap.caption}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox(event, idx + 1);
            }}
            className={`group/snap relative bg-white p-1.5 pb-4 shadow-[0_8px_18px_rgba(0,0,0,0.16)] transition-transform duration-300 hover:z-20 hover:scale-105 ${
              idx === 0
                ? "-rotate-3 hover:rotate-0"
                : "translate-y-1.5 rotate-3 hover:rotate-0"
            }`}
          >
            <span className="absolute -top-1.5 left-1/2 h-2.5 w-8 -translate-x-1/2 rounded-sm bg-[#d9b25f]/65" />
            <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-200">
              <img
                src={snap.image}
                alt={snap.caption}
                className="h-full w-full object-cover transition-transform duration-500 group-hover/snap:scale-110"
              />
            </div>
            <p className="mt-1 truncate text-center font-['Kaushan_Script',cursive] text-[10px] text-[#58111A]">
              {snap.caption}
            </p>
          </button>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap gap-1">
          {event.highlights.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#c9a45c]/45 bg-[#f3ead8] px-2 py-0.5 font-['Montserrat',sans-serif] text-[9px] font-semibold text-[#6f4a19]"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onOpenLightbox(event, 0)}
          className="shrink-0 font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#58111A] underline decoration-[#c9a45c] underline-offset-4 transition-colors hover:text-[#9c6f2e]"
        >
          View Album →
        </button>
      </div>
    </div>
  );
}

export default function PastEventsBook({
  theme = "dark",
  events: controlledEvents,
  categories: controlledCategories,
  selectedCategory: controlledCategory,
  onCategoryChange,
  bookRef,
  onOpenLightbox: externalOpenLightbox,
  showGalleryLink = false,
  sectionRef,
  headingAs = "h2",
  topPaddingClass = "pt-20 pb-20",
}) {
  const isLight = theme === "light";
  const [internalCategory, setInternalCategory] = useState("All Events");
  const selectedCategory = controlledCategory ?? internalCategory;

  const [fetchedEvents, setFetchedEvents] = useState(PAST_EVENTS);
  const [fetchedCategories, setFetchedCategories] = useState(EVENT_CATEGORIES);

  useEffect(() => {
    if (controlledEvents) return undefined;
    let active = true;
    api
      .getEvents()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.events) && res.events.length > 0) {
          setFetchedEvents(res.events);
        }
        if (Array.isArray(res.categories) && res.categories.length > 0) {
          setFetchedCategories(res.categories);
        }
      })
      .catch(() => {
        // Fallback to seed data
      });
    return () => {
      active = false;
    };
  }, [controlledEvents]);

  const sourceEvents = controlledEvents ?? fetchedEvents;
  const categories = controlledCategories ?? fetchedCategories;

  const [activeIndex, setActiveIndex] = useState(0);
  const [flipState, setFlipState] = useState(null);
  const [autoFlip, setAutoFlip] = useState(true);
  const [internalLightbox, setInternalLightbox] = useState(null);

  const flipTimerRef = useRef(null);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === "All Events") return sourceEvents;
    return sourceEvents.filter((item) => item.category === selectedCategory);
  }, [selectedCategory, sourceEvents]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filteredEvents.length - 1));
  const total = filteredEvents.length;

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  const triggerFlip = useCallback(
    (targetIndex, forcedDirection) => {
      if (total <= 1 || flipState) return;
      const nextIdx = ((targetIndex % total) + total) % total;
      if (nextIdx === safeIndex) return;

      const direction =
        forcedDirection || (nextIdx > safeIndex ? "next" : "prev");

      setFlipState({
        fromIdx: safeIndex,
        toIdx: nextIdx,
        direction,
      });

      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      flipTimerRef.current = setTimeout(() => {
        setActiveIndex(nextIdx);
        setFlipState(null);
      }, 760);
    },
    [total, flipState, safeIndex]
  );

  useImperativeHandle(
    bookRef,
    () => ({
      flipTo: (idx) =>
        triggerFlip(idx, idx >= safeIndex ? "next" : "prev"),
    }),
    [triggerFlip, safeIndex]
  );

  // Auto-flip every 5.5s when enabled and no lightbox is open
  useEffect(() => {
    if (!autoFlip || internalLightbox || total <= 1 || flipState) {
      return undefined;
    }

    const id = setInterval(() => {
      triggerFlip(safeIndex + 1, "next");
    }, 5500);

    return () => clearInterval(id);
  }, [autoFlip, internalLightbox, total, flipState, safeIndex, triggerFlip]);

  const handleCategoryClick = (category) => {
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    setFlipState(null);
    setActiveIndex(0);
    if (onCategoryChange) {
      onCategoryChange(category);
    } else {
      setInternalCategory(category);
    }
  };

  const handleOpenLightbox = (event, photoIdx = 0) => {
    if (externalOpenLightbox) {
      externalOpenLightbox(event, photoIdx);
      return;
    }
    const photos = [
      { image: event.coverImage, caption: `${event.title} — Main Showcase` },
      ...event.snapshots,
    ];
    setInternalLightbox({ event, photos, photoIdx });
  };

  const visualActiveIndex = flipState ? flipState.toIdx : safeIndex;
  const currentEvent = filteredEvents[safeIndex];

  const leftBaseEvent =
    flipState?.direction === "prev"
      ? filteredEvents[flipState.toIdx]
      : filteredEvents[flipState ? flipState.fromIdx : safeIndex];

  const rightBaseEvent =
    flipState?.direction === "next"
      ? filteredEvents[flipState.toIdx]
      : filteredEvents[flipState ? flipState.fromIdx : safeIndex];

  const HeadingTag = headingAs;

  return (
    <>
      <section
        ref={sectionRef}
        id="past-events"
        className={`relative w-full overflow-hidden ${topPaddingClass} ${
          isLight
            ? "bg-gradient-to-b from-[#fffaf1] via-[#f8f0e2] to-[#f4ead9] text-[#2c1518]"
            : "bg-gradient-to-b from-[#172133] via-[#1b1018] to-[#120709] text-white"
        }`}
      >
        {/* Ambient background glow */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-24 h-[520px] w-[min(92vw,1100px)] -translate-x-1/2 rounded-full blur-[130px] ${
            isLight ? "bg-[#d9b25f]/18" : "bg-[#c9a45c]/12"
          }`}
        />

        {/* Editorial Header */}
        <div className="relative z-10 mx-auto max-w-4xl px-[4vw] text-center">
          <HeadingTag
            className={`font-['Kaushan_Script',cursive] text-4xl sm:text-5xl lg:text-6xl ${
              isLight ? "text-[#58111A]" : "text-white drop-shadow"
            }`}
          >
            Explore Our Past Events
          </HeadingTag>

          <p
            className={`mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed sm:text-base ${
              isLight ? "text-[#583f42]" : "text-white/80"
            }`}
          >
            Flip through our 3D celebration album — from grand royal wedding mandaps and vibrant
            sangeet nights to starlit poolside gatherings and heritage galas.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className={`rounded-full px-4 py-2 font-['Montserrat',sans-serif] text-xs font-medium tracking-wide transition-all duration-300 sm:text-sm ${
                    active
                      ? "bg-gradient-to-br from-[#d4b46a] to-[#a88245] text-white shadow-[0_6px_20px_rgba(168,130,69,0.35)]"
                      : isLight
                      ? "border border-[#58111A]/15 bg-white/90 text-[#4a2b2f] shadow-sm hover:border-[#c9a45c] hover:text-[#58111A]"
                      : "border border-white/20 bg-white/8 text-white/80 hover:border-[#d9b25f]/60 hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Stacked Coverflow + Flipping Open-Book Stage (Full-Width Desktop / Tablet) */}
        <div className="relative z-10 mt-10 hidden w-full sm:block">
          <div
            className="book-perspective relative flex w-full items-center justify-center"
            style={{ height: "clamp(380px, 36vw, 580px)" }}
          >
            {/* Left & Right Fanned Depth Cards */}
            {filteredEvents.map((ev, idx) => {
              const offset = idx - visualActiveIndex;
              if (offset === 0 || Math.abs(offset) > 4) return null;

              const abs = Math.abs(offset);
              const sign = Math.sign(offset);
              const translateX = `calc(${sign} * (clamp(185px, 19vw, 330px) + ${abs} * clamp(48px, 5.2vw, 96px)))`;
              const translateZ = -abs * 65;
              const rotateY = sign * -22;
              const scale = 1 - abs * 0.06;
              const opacity = Math.max(isLight ? 0.48 : 0.32, 0.94 - abs * 0.14);

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() =>
                    triggerFlip(idx, offset > 0 ? "next" : "prev")
                  }
                  aria-label={`Flip to ${ev.title}`}
                  className={`group absolute overflow-hidden rounded-2xl border bg-[#1b0d10] focus:outline-none ${
                    isLight
                      ? "border-[#c9a45c]/40 shadow-[0_18px_38px_rgba(62,24,29,0.22)]"
                      : "border-white/25 shadow-[0_24px_50px_rgba(0,0,0,0.65)]"
                  }`}
                  style={{
                    width: "clamp(270px, 27vw, 460px)",
                    height: "clamp(330px, 31vw, 520px)",
                    transform: `translate3d(${translateX}, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    zIndex: 20 - abs,
                    opacity,
                    transition:
                      "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease",
                  }}
                >
                  <img
                    src={ev.coverImage}
                    alt={ev.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/30 transition-opacity duration-300 group-hover:opacity-75" />
                  <div
                    className={`absolute bottom-4 ${
                      sign < 0 ? "left-4 text-left" : "right-4 text-right"
                    } max-w-[75%]`}
                  >
                    <span className="block font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-wider text-[#f3d89b]">
                      {ev.category}
                    </span>
                    <span className="font-['Kaushan_Script',cursive] text-base text-white drop-shadow">
                      {ev.title}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Center Two-Page Open Book Spread */}
            <div
              className={`book-perspective relative z-30 flex rounded-2xl ring-1 ${
                isLight
                  ? "shadow-[0_28px_70px_rgba(88,17,26,0.2)] ring-[#c9a45c]/35"
                  : "shadow-[0_32px_80px_rgba(0,0,0,0.75)] ring-white/20"
              }`}
              style={{
                width: "clamp(560px, 56vw, 960px)",
                height: "clamp(360px, 34vw, 550px)",
              }}
            >
              <div className="h-full w-1/2">
                <SpreadLeftPage event={leftBaseEvent} />
              </div>

              <div className="h-full w-1/2">
                <SpreadRightPage
                  event={rightBaseEvent}
                  index={
                    flipState?.direction === "next"
                      ? flipState.toIdx
                      : flipState
                      ? flipState.fromIdx
                      : safeIndex
                  }
                  total={total}
                  onOpenLightbox={handleOpenLightbox}
                  isLight={isLight}
                />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-[2px] -translate-x-1/2 bg-black/40 shadow-[0_0_16px_rgba(0,0,0,0.5)]"
              />

              {/* 3D Turning Page Leaf (Next: Right -> Left) */}
              {flipState && flipState.direction === "next" && (
                <div className="preserve-3d animate-flip-next pointer-events-none absolute inset-y-0 left-1/2 z-50 w-1/2">
                  <div className="backface-hidden absolute inset-0">
                    <SpreadRightPage
                      event={filteredEvents[flipState.fromIdx]}
                      index={flipState.fromIdx}
                      total={total}
                      onOpenLightbox={handleOpenLightbox}
                      isLight={isLight}
                    />
                  </div>
                  <div
                    className="backface-hidden absolute inset-0"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <SpreadLeftPage event={filteredEvents[flipState.toIdx]} />
                  </div>
                </div>
              )}

              {/* 3D Turning Page Leaf (Prev: Left -> Right) */}
              {flipState && flipState.direction === "prev" && (
                <div className="preserve-3d animate-flip-prev pointer-events-none absolute inset-y-0 left-0 z-50 w-1/2">
                  <div className="backface-hidden absolute inset-0">
                    <SpreadLeftPage event={filteredEvents[flipState.fromIdx]} />
                  </div>
                  <div
                    className="backface-hidden absolute inset-0"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <SpreadRightPage
                      event={filteredEvents[flipState.toIdx]}
                      index={flipState.toIdx}
                      total={total}
                      onOpenLightbox={handleOpenLightbox}
                      isLight={isLight}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Floating Circular Control Dock */}
          <div className="mt-6 flex flex-col items-center gap-3">
            <div
              className={`inline-flex items-center gap-3 rounded-full border px-3 py-2 backdrop-blur-md ${
                isLight
                  ? "border-[#c9a45c]/35 bg-white/90 shadow-[0_10px_28px_rgba(88,17,26,0.12)]"
                  : "border-white/15 bg-white/8 shadow-xl"
              }`}
            >
              <button
                type="button"
                onClick={() => triggerFlip(safeIndex - 1, "prev")}
                aria-label="Previous event spread"
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95 ${
                  isLight
                    ? "border-[#58111A]/15 bg-[#faf4ea] text-[#58111A] hover:border-[#c9a45c] hover:bg-[#58111A] hover:text-white"
                    : "border-white/20 bg-white/10 text-white hover:border-[#d9b25f] hover:bg-white/20"
                }`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => setAutoFlip((p) => !p)}
                aria-label={autoFlip ? "Pause auto-flip" : "Resume auto-flip"}
                title={autoFlip ? "Pause auto-flip" : "Auto-flip album"}
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95 ${
                  isLight
                    ? "border-[#58111A]/15 bg-[#faf4ea] text-[#58111A] hover:border-[#c9a45c] hover:bg-[#58111A] hover:text-white"
                    : "border-white/20 bg-white/10 text-white hover:border-[#d9b25f] hover:bg-white/20"
                }`}
              >
                {autoFlip ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                    <rect x="6.5" y="5" width="3.5" height="14" rx="1" />
                    <rect x="14" y="5" width="3.5" height="14" rx="1" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 translate-x-0.5">
                    <path d="M7 5.2a1 1 0 0 1 1.52-.85l10.5 6.8a1 1 0 0 1 0 1.7l-10.5 6.8A1 1 0 0 1 7 18.8V5.2Z" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleOpenLightbox(currentEvent, 0)}
                aria-label="Expand current event gallery"
                title="Expand event photos"
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95 ${
                  isLight
                    ? "border-[#58111A]/15 bg-[#faf4ea] text-[#58111A] hover:border-[#c9a45c] hover:bg-[#58111A] hover:text-white"
                    : "border-white/20 bg-white/10 text-white hover:border-[#d9b25f] hover:bg-white/20"
                }`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => triggerFlip(safeIndex + 1, "next")}
                aria-label="Next event spread"
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95 ${
                  isLight
                    ? "border-[#58111A]/15 bg-[#faf4ea] text-[#58111A] hover:border-[#c9a45c] hover:bg-[#58111A] hover:text-white"
                    : "border-white/20 bg-white/10 text-white hover:border-[#d9b25f] hover:bg-white/20"
                }`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>

            <p
              className={`font-['Montserrat',sans-serif] text-xs tracking-wider ${
                isLight ? "text-[#6d5053]" : "text-white/60"
              }`}
            >
              Click any side card or use arrows to flip through {total} past celebrations
            </p>

            {showGalleryLink && (
              <a
                href="#gallery"
                className={`mt-1 inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-['Montserrat',sans-serif] text-xs font-semibold tracking-wide transition-all duration-300 hover:-translate-y-0.5 ${
                  isLight
                    ? "bg-[#58111A] text-[#fff6e6] shadow-[0_10px_25px_rgba(88,17,26,0.22)] hover:bg-[#6e1722]"
                    : "border border-[#d9b25f]/60 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                <span>View Full Events Gallery</span>
                <span>→</span>
              </a>
            )}
          </div>
        </div>

        {/* Mobile Compact Event Card Carousel (< sm) */}
        <div className="relative z-10 mt-8 px-[4vw] sm:hidden">
          <div
            className={`overflow-hidden rounded-2xl border bg-[#fffdf8] text-[#2c1518] ${
              isLight
                ? "border-[#c9a45c]/40 shadow-[0_20px_45px_rgba(88,17,26,0.16)]"
                : "border-white/20 shadow-2xl"
            }`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <img
                src={currentEvent.coverImage}
                alt={currentEvent.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-wider text-[#f3d89b] backdrop-blur-md">
                {currentEvent.category}
              </span>
              <p className="absolute bottom-3 left-3 font-['Montserrat',sans-serif] text-xs font-medium text-white/90">
                {currentEvent.date} • {currentEvent.guests}
              </p>
            </div>
            <div className="p-5">
              <h3 className="font-['Kaushan_Script',cursive] text-2xl text-[#58111A]">
                {currentEvent.title}
              </h3>
              <p className="mt-2 font-['Montserrat',sans-serif] text-xs leading-relaxed text-[#4b3538]">
                {currentEvent.story}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleOpenLightbox(currentEvent, 0)}
                  className="rounded-full bg-[#58111A] px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
                >
                  View Event Photos
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((safeIndex - 1 + total) % total)}
                    aria-label="Previous event"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#58111A]/25 text-[#58111A]"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((safeIndex + 1) % total)}
                    aria-label="Next event"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#58111A]/25 text-[#58111A]"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {showGalleryLink && (
            <div className="mt-5 text-center">
              <a
                href="#gallery"
                className="inline-flex items-center gap-2 rounded-full bg-[#58111A] px-6 py-2.5 font-['Montserrat',sans-serif] text-xs font-semibold text-[#fff6e6] shadow-md"
              >
                <span>View Full Events Gallery</span>
                <span>→</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Built-in Lightbox when used standalone (e.g. on Home page) */}
      {!externalOpenLightbox && (
        <EventLightbox
          lightbox={internalLightbox}
          onClose={() => setInternalLightbox(null)}
          onSelectPhoto={(idx) =>
            setInternalLightbox((prev) => (prev ? { ...prev, photoIdx: idx } : null))
          }
        />
      )}
    </>
  );
}
