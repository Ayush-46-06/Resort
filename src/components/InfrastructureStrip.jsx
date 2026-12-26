import { INFRASTRUCTURE_PILLARS } from "../data/resortData";
import Reveal from "./Reveal";

export default function InfrastructureStrip() {
  return (
    <section
      aria-label="Always Available Resort Essentials"
      className="relative w-full overflow-hidden border-y border-[#e3d2b0] bg-[#fffdf8] px-[4vw] py-14 text-[#2c1518]"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-8 text-center">
          <p className="font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#8a6530]">
            With Every Resort Booking
          </p>
          <h2 className="mt-1 font-['Cormorant_SC',serif] text-2xl font-bold tracking-wide text-[#58111A] sm:text-3xl">
            Complete Hospitality &amp; Safety Infrastructure
          </h2>
        </Reveal>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {INFRASTRUCTURE_PILLARS.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 55}>
              <div className="group flex h-full flex-col items-center rounded-2xl border border-[#ece0cb] bg-[#fdfaf3] p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#c9a45c] hover:bg-white hover:shadow-md">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#d9b25f]/40 bg-white text-xl shadow-sm transition-transform duration-300 group-hover:scale-110">
                  {item.icon}
                </span>
                <h3 className="mt-3 font-['Montserrat',sans-serif] text-xs font-bold text-[#3b1c20]">
                  {item.title}
                </h3>
                <p className="mt-1 font-['Montserrat',sans-serif] text-[10.5px] leading-snug text-[#6c5255]">
                  {item.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
