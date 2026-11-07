import { useState } from "react";
import CTA from "../UI/CTA"; // Importing from the UI folder

const HERO_IMAGES = [
  "https://picsum.photos/seed/treat1/1920/1080",
  "https://picsum.photos/seed/treat2/1920/1080",
  "https://picsum.photos/seed/treat3/1920/1080",
];

const field =
  "flex flex-col gap-1 border-[#d9b25f]/30 px-5 py-3 text-left sm:border-r last:border-r-0";
const label = "text-xs font-medium tracking-wide text-[#d9b25f]";
const input =
  "bg-transparent text-base text-[#fff6e6] outline-none [color-scheme:dark] placeholder:text-[#fff6e6]/60";

export default function Home() {
  const [heroImage] = useState(
    () => HERO_IMAGES[Math.floor(Math.random() * HERO_IMAGES.length)]
  );

  return (
    <>
      {/* --- HERO SECTION --- */}
      <section
        className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#2a1608] bg-cover bg-center"
        style={heroImage ? { backgroundImage: `url('${heroImage}')` } : undefined}
      >
        {/* Fallback festive backdrop */}
        {!heroImage && (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(circle at 15% 72%, rgba(255,190,90,.6) 0 4px, transparent 5px),
                radial-gradient(ellipse at 50% 100%, #b5651d 0%, transparent 60%),
                linear-gradient(180deg, #1c0f06 0%, #4a2610 55%, #2a1608 100%)`,
            }}
          />
        )}

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/70" />

        {/* Content */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-[4vw] pt-32 text-center">
          <p className="mb-4 font-['Cormorant_SC',serif] text-lg tracking-widest text-[#d9b25f] sm:text-xl">
            Treat Hotels &amp; Resorts
          </p>

          <h1 className="mx-auto max-w-3xl font-['Cormorant_SC',serif] text-4xl font-semibold leading-tight text-[#fff6e6] sm:text-5xl lg:text-7xl">
            Light up your Diwali with a stay that feels like home
          </h1>

          <p className="mx-auto mt-6 max-w-xl font-['Montserrat',sans-serif] text-base leading-relaxed text-[#fff6e6]/85 sm:text-lg">
            Festive dinners, decorated courtyards and rooms made for the whole
            family. Book direct and get our Diwali offers.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#"
              className="rounded-full bg-gradient-to-br from-[#c9a45c] to-[#a88245] px-8 py-3.5 font-['Montserrat',sans-serif] text-base font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5"
            >
              Reserve Now
            </a>
            <a
              href="#"
              className="rounded-full border-2 border-dotted border-[#d9b25f] bg-black/30 px-8 py-3 font-['Cormorant_SC',serif] text-xl font-semibold text-[#d9b25f] transition-colors hover:bg-black/50"
            >
              View Diwali Offers
            </a>
          </div>

          {/* Booking bar */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mx-auto mt-14 grid max-w-4xl grid-cols-1 items-center overflow-hidden rounded-2xl border border-[#d9b25f]/40 bg-[#58111A]/85 font-['Montserrat',sans-serif] backdrop-blur-md sm:grid-cols-[1fr_1fr_1fr_auto]"
          >
            <label className={field}>
              <span className={label}>Check-in</span>
              <input type="date" className={input} />
            </label>
            <label className={field}>
              <span className={label}>Check-out</span>
              <input type="date" className={input} />
            </label>
            <label className={field}>
              <span className={label}>Guests</span>
              <select className={`${input} [&>option]:text-black`} defaultValue="2">
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "guest" : "guests"}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="m-3 rounded-xl bg-gradient-to-br from-[#c9a45c] to-[#a88245] px-8 py-3.5 text-base font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              Check availability
            </button>
          </form>
        </div>
      </section>

      {/* --- CTA SECTION --- */}
      <CTA
        title="MAKE A SPLASH IN ROYALTY"
        description="Pick your date and guest count and our event curators will organize the ultimate pool celebration with food, beverages, and music."
        buttons={[
          {
            label: "Book Your Event",
            href: "#book",
            variant: "primary",
          },
          {
            label: "WhatsApp Us",
            href: "https://wa.me/917235830554",
            variant: "secondary",
            target: "_blank",
            rel: "noopener noreferrer",
          },
          {
            label: "Call Now",
            href: "tel:+917235830554",
            variant: "secondary",
          },
        ]}
      />
    </>
  );
}