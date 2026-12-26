import { useEffect, useMemo, useRef, useState } from "react";
import PastEventsBook, { EventLightbox } from "../components/PastEventsBook";
import { EVENT_CATEGORIES, PAST_EVENTS } from "../data/pastEvents";
import { BRAND, makeWhatsAppLink } from "../data/resortData";
import { api } from "../lib/api";
import CTA from "../UI/CTA";

const CAMPUS_SHOWCASE = [
  {
    title: "AC Conference & Seminar Hall",
    subtitle: "Plush executive seating & AV projection",
    image: "/images/services/seminar-hall.jpg",
  },
  {
    title: "Bridal Beauty Parlour Suite",
    subtitle: "On-site grooming & royal vanity suite",
    image: "/images/services/bridal-parlour.jpg",
  },
  {
    title: "Library & Study Centre",
    subtitle: "Peaceful reading hall overlooking gardens",
    image: "/images/services/study-library.jpg",
  },
  {
    title: "Fire & Safety Training Ground",
    subtitle: "Practical emergency & industrial drills",
    image: "/images/services/safety-training.jpg",
  },
];

export default function Gallery() {
  const [allEvents, setAllEvents] = useState(PAST_EVENTS);
  const [categories, setCategories] = useState(EVENT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState("All Events");
  const [lightbox, setLightbox] = useState(null);

  const albumSectionRef = useRef(null);
  const bookRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .getEvents()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.events) && res.events.length > 0) {
          setAllEvents(res.events);
        }
        if (Array.isArray(res.categories) && res.categories.length > 0) {
          setCategories(res.categories);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === "All Events") return allEvents;
    return allEvents.filter((item) => item.category === selectedCategory);
  }, [selectedCategory, allEvents]);

  const openLightbox = (event, photoIdx = 0) => {
    const photos = [
      { image: event.coverImage, caption: `${event.title} — Main Showcase` },
      ...event.snapshots,
    ];
    setLightbox({ event, photos, photoIdx });
  };

  return (
    <div className="min-h-screen bg-[#120709] text-white">
      <PastEventsBook
        theme="dark"
        headingAs="h1"
        topPaddingClass="pt-28 pb-16"
        events={allEvents}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onOpenLightbox={openLightbox}
        sectionRef={albumSectionRef}
        bookRef={bookRef}
      />

      {/* --- ALL PAST EVENTS ARCHIVE GRID --- */}
      <section className="mx-auto max-w-7xl px-[4vw] py-16">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-['Cormorant_SC',serif] text-sm tracking-[0.25em] text-[#d9b25f]">
              Curated Celebration Moments
            </p>
            <h2 className="mt-1 font-['Cormorant_SC',serif] text-3xl font-semibold text-white sm:text-4xl">
              {selectedCategory === "All Events"
                ? "Signature Events Gallery"
                : selectedCategory}
            </h2>
          </div>
          <span className="font-['Montserrat',sans-serif] text-xs tracking-wider text-white/60">
            Showing {filteredEvents.length}{" "}
            {filteredEvents.length === 1 ? "event" : "events"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event, idx) => (
            <article
              key={event.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#1c0c10] transition-all duration-300 hover:-translate-y-1 hover:border-[#d9b25f]/50 hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
            >
              <button
                type="button"
                onClick={() => openLightbox(event, 0)}
                className="relative aspect-[16/10] w-full overflow-hidden text-left focus:outline-none"
              >
                <img
                  src={event.coverImage}
                  alt={event.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                <span className="absolute left-3.5 top-3.5 rounded-full border border-white/25 bg-black/45 px-3 py-1 font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-wider text-[#f3d89b] backdrop-blur-md">
                  {event.category}
                </span>

                <div className="absolute inset-x-4 bottom-3 flex items-center justify-between font-['Montserrat',sans-serif] text-[11px] text-white/85">
                  <span>{event.date}</span>
                  <span>{event.guests}</span>
                </div>
              </button>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-['Kaushan_Script',cursive] text-2xl text-white transition-colors group-hover:text-[#f3d89b]">
                    {event.title}
                  </h3>
                  <p className="mt-1 font-['Cormorant_SC',serif] text-xs tracking-[0.18em] text-[#d9b25f]">
                    {event.venue}
                  </p>
                  <p className="mt-3 font-['Montserrat',sans-serif] text-xs leading-relaxed text-white/75">
                    {event.story}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      albumSectionRef.current?.scrollIntoView({ behavior: "smooth" });
                      bookRef.current?.flipTo(idx);
                    }}
                    className="hidden font-['Montserrat',sans-serif] text-xs font-medium text-[#d9b25f] transition-colors hover:text-[#ffe8b3] sm:inline-flex"
                  >
                    Open in 3D Album
                  </button>

                  <button
                    type="button"
                    onClick={() => openLightbox(event, 0)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 font-['Montserrat',sans-serif] text-xs font-medium text-white transition-colors hover:border-[#d9b25f] hover:bg-white/15"
                  >
                    <span>Explore Photos</span>
                    <span>↗</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* --- MORE SPACES INSIDE OUR RESORT --- */}
      <section className="mx-auto max-w-7xl px-[4vw] pb-20">
        <div className="mb-8 border-b border-white/10 pb-5">
          <p className="font-['Cormorant_SC',serif] text-sm tracking-[0.25em] text-[#d9b25f]">
            Inside Our Resort
          </p>
          <h2 className="mt-1 font-['Cormorant_SC',serif] text-3xl font-semibold text-white sm:text-4xl">
            Halls, Bridal Parlour &amp; Training Spaces
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CAMPUS_SHOWCASE.map((item) => (
            <div
              key={item.title}
              className="group overflow-hidden rounded-2xl border border-[#d9b25f]/25 bg-[#1c0c10] transition-all duration-300 hover:-translate-y-1 hover:border-[#d9b25f]/70"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              </div>
              <div className="p-4">
                <h3 className="font-['Cormorant_SC',serif] text-lg font-bold text-[#ffe8b3]">
                  {item.title}
                </h3>
                <p className="mt-1 font-['Montserrat',sans-serif] text-[11px] text-white/70">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- CTA BANNER --- */}
      <CTA
        title="HOST YOUR NEXT CELEBRATION WITH US"
        description="Inspired by our past events? Let our hospitality curators design your dream wedding, reception, pool party, conference, or safety training at Kalash Vatika Resort."
        buttons={[
          { label: "Book Your Event", href: "#home", variant: "primary" },
          {
            label: "WhatsApp Us",
            href: makeWhatsAppLink(
              `Hello ${BRAND.name}! I explored the gallery and would like to book an event.`
            ),
            variant: "secondary",
            target: "_blank",
            rel: "noopener noreferrer",
          },
          { label: "Call Now", href: BRAND.phoneHref, variant: "secondary" },
        ]}
      />

      <EventLightbox
        lightbox={lightbox}
        onClose={() => setLightbox(null)}
        onSelectPhoto={(idx) =>
          setLightbox((prev) => (prev ? { ...prev, photoIdx: idx } : null))
        }
      />
    </div>
  );
}
