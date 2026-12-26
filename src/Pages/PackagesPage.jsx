import PackagesAndBuilder from "../components/PackagesAndBuilder";
import FaqSection from "../components/FaqSection";
import CTA from "../UI/CTA";
import { BRAND, makeWhatsAppLink } from "../data/resortData";

export default function PackagesPage() {
  return (
    <div className="min-h-screen bg-[#fffaf2]">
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
            Packages &amp; Quote Builder
          </h1>

          <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/82 sm:text-base">
            Choose a ready plan for weddings, pool parties, Roka ceremonies, or conferences — or
            build your own customized resort checklist and save an official quote.
          </p>
        </div>
      </section>

      <PackagesAndBuilder hideHeading />
      <FaqSection />

      <CTA
        title="READY TO LOCK YOUR DATE?"
        description="Submit a quick booking or contact inquiry and our team will get back to you promptly."
        buttons={[
          { label: "Book Now", href: "#book-now", variant: "primary" },
          { label: "Contact Us", href: "#contact", variant: "secondary" },
          {
            label: "WhatsApp Us",
            href: makeWhatsAppLink(`Hello ${BRAND.name}! Please share package pricing details.`),
            variant: "secondary",
            target: "_blank",
            rel: "noopener noreferrer",
          },
        ]}
      />
    </div>
  );
}
