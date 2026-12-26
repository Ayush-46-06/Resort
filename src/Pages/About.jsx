import StatsRibbon from "../components/StatsRibbon";
import VenuesShowcase from "../components/VenuesShowcase";
import InfrastructureStrip from "../components/InfrastructureStrip";
import TestimonialsMarquee from "../components/TestimonialsMarquee";
import CTA from "../UI/CTA";
import Reveal from "../components/Reveal";
import { BRAND, makeWhatsAppLink } from "../data/resortData";

export default function About({ onNavigate }) {
  return (
    <div className="min-h-screen bg-[#fffaf1] text-[#2c1518]">
      {/* Royal Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1e0508] via-[#4a0e16] to-[#34080e] px-[4vw] pb-20 pt-32 text-center text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden="true"
          className="royal-pattern-overlay pointer-events-none absolute inset-0 opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-16 h-64 w-[min(92vw,760px)] -translate-x-1/2 rounded-full bg-[#d9b25f]/18 blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          <h1 className="font-['Kaushan_Script',cursive] text-4xl leading-tight text-white drop-shadow sm:text-5xl lg:text-6xl">
            One Grand Resort, Countless Memories
          </h1>

          <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/82 sm:text-base">
            Located on Hata-Pipraich Road, Gorakhpur, Kalash Vatika Resort brings royal wedding
            lawns, AC &amp; VVIP halls, swimming pool, gardens, and training spaces together under
            one welcoming roof.
          </p>
        </div>
      </section>

      {/* Our Story Editorial Section */}
      <section className="mx-auto max-w-6xl px-[4vw] py-16 sm:py-22">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <Reveal variant="scale">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#d9b25f]/45 bg-[#1a080b] shadow-[0_24px_65px_rgba(88,17,26,0.18)]">
              <img
                src="https://ik.imagekit.io/vtfcbjo5c/kalash-vatika/hero/royal-courtyard.jpg"
                alt="Kalash Vatika Resort Courtyard"
                className="aspect-[16/11] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f3d89b]">
                  Managing Director
                </p>
                <p className="font-['Cormorant_SC',serif] text-2xl font-bold tracking-wide">
                  {BRAND.director}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <span className="inline-flex items-center gap-2 font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8a6530]">
              <span className="h-px w-6 bg-[#c9a45c]" />
              Our Philosophy
            </span>
            <h2 className="mt-3 font-['Cormorant_SC',serif] text-3xl font-bold leading-tight text-[#58111A] sm:text-4xl">
              {BRAND.tagline}
            </h2>
            <p className="mt-4 font-['Montserrat',sans-serif] text-sm leading-relaxed text-[#573e41]">
              Kalash Vatika Resort was envisioned as a single, dependable destination in Gorakhpur
              where families never have to juggle separate vendors or venues. From auspicious Bride
              Viewing (Roka), engagements, weddings, receptions, and farewells to birthdays,
              swimming pool parties, and family reunions — every essential arrangement lives right
              here on-site.
            </p>
            <p className="mt-3 font-['Montserrat',sans-serif] text-sm leading-relaxed text-[#573e41]">
              Beyond joyful celebrations, our air-conditioned halls, quiet library &amp; study
              area, high-speed internet, and spacious open grounds are also available for schools,
              businesses, and organizations hosting academic programs, workshops, seminars, and
              fire &amp; industrial safety awareness training.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 font-['Montserrat',sans-serif] text-xs">
              {[
                "On-Site Beauty Parlour",
                "Professional Cooks & Waiters",
                "24×7 Generator Backup",
                "Fire Safety & Security",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-xl border border-[#e5d5b6] bg-white px-3.5 py-2.5 font-semibold text-[#3a1d21]"
                >
                  <span className="text-[#a87b39]">◆</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate?.("services", "#services")}
                className="btn-royal-gold cursor-pointer rounded-full px-6 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
              >
                Explore All Services →
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.("contact", "#contact")}
                className="cursor-pointer rounded-full border border-[#58111A]/25 bg-white px-6 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
              >
                Contact Us
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      <StatsRibbon />
      <VenuesShowcase />
      <InfrastructureStrip />
      <TestimonialsMarquee />

      <CTA
        title="VISIT KALASH VATIKA RESORT"
        description={`Located at ${BRAND.location}. Schedule a walkthrough with our team or submit your event inquiry online.`}
        buttons={[
          { label: "Send Inquiry", href: "#contact", variant: "primary" },
          { label: "Book Now", href: "#book-now", variant: "secondary" },
          {
            label: "WhatsApp Us",
            href: makeWhatsAppLink(`Hello ${BRAND.name}! I would like to schedule a resort visit.`),
            variant: "secondary",
            target: "_blank",
            rel: "noopener noreferrer",
          },
        ]}
      />
    </div>
  );
}
