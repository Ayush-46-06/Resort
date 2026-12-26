import HeroSection from "./HeroSection";
import EventBookingBar from "./EventBookingBar";
import StatsRibbon from "./StatsRibbon";
import ServicesSection from "./ServicesSection";
import VenuesShowcase from "./VenuesShowcase";
import AcademySection from "./AcademySection";
import PastEventsBook from "./PastEventsBook";
import PackagesAndBuilder from "./PackagesAndBuilder";
import InfrastructureStrip from "./InfrastructureStrip";
import TestimonialsMarquee from "./TestimonialsMarquee";
import FaqSection from "./FaqSection";
import CTA from "../UI/CTA";
import { BRAND, makeWhatsAppLink } from "../data/resortData";

export default function Home() {
  return (
    <>
      <HeroSection />

      {/* --- FLOATING EVENT & TRAINING BOOKING BAR --- */}
      <EventBookingBar />

      {/* --- ANIMATED HERITAGE STATS RIBBON --- */}
      <StatsRibbon />

      {/* --- ALL 17 MAJOR SERVICES + ARCHED THEMES + LIVE SEARCH --- */}
      <ServicesSection />

      {/* --- INTERACTIVE SIGNATURE VENUES WALKTHROUGH --- */}
      <VenuesShowcase />

      {/* --- DEDICATED EDUCATION, LIBRARY & SAFETY TRAINING WING --- */}
      <AcademySection />

      {/* --- LIGHT-THEME PAST EVENTS 3D FLIPBOOK ALBUM --- */}
      <PastEventsBook
        theme="light"
        showGalleryLink
        topPaddingClass="pt-20 pb-20 sm:pt-24 sm:pb-24"
      />

      {/* --- CURATED PACKAGES & INTERACTIVE CHECKLIST BUILDER --- */}
      <PackagesAndBuilder />

      {/* --- 6-PILLAR INFRASTRUCTURE & SAFETY TRUST STRIP --- */}
      <InfrastructureStrip />

      {/* --- INFINITE TESTIMONIALS MARQUEE --- */}
      <TestimonialsMarquee />

      {/* --- INTERACTIVE ROYAL FAQ ACCORDION --- */}
      <FaqSection />

      {/* --- FINAL CONVERSION CTA --- */}
      <div id="cta-section">
        <CTA
          title="BOOK KALASH VATIKA RESORT FOR YOUR NEXT OCCASION"
          description="One grand resort in Gorakhpur for weddings, Roka ceremonies, pool parties, family gatherings, meetings, seminars, study sessions, and safety training — all with full on-site hospitality."
          buttons={[
            {
              label: "Book Your Date",
              href: "#book-now",
              variant: "primary",
            },
            {
              label: "WhatsApp Us",
              href: makeWhatsAppLink(
                `Hello ${BRAND.name}! I would like to book a date or visit the resort.`
              ),
              variant: "secondary",
              target: "_blank",
              rel: "noopener noreferrer",
            },
            {
              label: "Call Now",
              href: BRAND.phoneHref,
              variant: "secondary",
            },
          ]}
        />
      </div>
    </>
  );
}
