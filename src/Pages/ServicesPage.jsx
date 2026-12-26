import ServicesSection from "../components/ServicesSection";
import AcademySection from "../components/AcademySection";
import InfrastructureStrip from "../components/InfrastructureStrip";
import CTA from "../UI/CTA";
import { BRAND, makeWhatsAppLink } from "../data/resortData";

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#fffaf1]">
      {/* Royal Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1e0508] via-[#4a0e16] to-[#34080e] px-[4vw] pb-18 pt-32 text-center text-white sm:pb-20 sm:pt-36">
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
            Major &amp; Additional Services
          </h1>

          <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/82 sm:text-base">
            Every celebration, hospitality, infrastructure, and education &amp; safety training
            facility offered at Kalash Vatika Resort — synced live from our database.
          </p>
        </div>
      </section>

      <ServicesSection />
      <AcademySection />
      <InfrastructureStrip />

      <CTA
        title="NEED A CUSTOM COMBINATION OF SERVICES?"
        description="Tell us your occasion, theme, and guest count — we'll arrange everything under one roof."
        buttons={[
          { label: "Send Inquiry", href: "#contact", variant: "primary" },
          { label: "Explore Packages", href: "#packages", variant: "secondary" },
          {
            label: "WhatsApp Us",
            href: makeWhatsAppLink(`Hello ${BRAND.name}! I would like details about your services.`),
            variant: "secondary",
            target: "_blank",
            rel: "noopener noreferrer",
          },
        ]}
      />
    </div>
  );
}
