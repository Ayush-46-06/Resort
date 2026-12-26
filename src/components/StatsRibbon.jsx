import { useCountUp, useScrollReveal } from "../hooks/useScrollReveal";

const STATS = [
  { value: 17, suffix: "", label: "Major Resort Services", sub: "All available under one roof" },
  { value: 8, suffix: "", label: "Additional Services", sub: "Education, study & safety" },
  { value: 800, suffix: "+", label: "Guest Capacity", sub: "Open lawns & AC halls" },
  { value: 24, suffix: "×7", label: "Power & Security", sub: "Generator & fire safety" },
];

function StatCard({ item, start, delay }) {
  const count = useCountUp(item.value, 1300, start);

  return (
    <div
      className="group relative flex flex-col items-center rounded-2xl border border-[#d9b25f]/25 bg-white/5 px-4 py-6 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#d9b25f]/60 hover:bg-white/10"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <span className="font-['Cormorant_SC',serif] text-4xl font-bold tracking-wide text-[#f3d89b] sm:text-5xl">
        {count}
        {item.suffix}
      </span>
      <span className="mt-1.5 font-['Montserrat',sans-serif] text-xs font-semibold uppercase tracking-[0.16em] text-white sm:text-[13px]">
        {item.label}
      </span>
      <span className="mt-1 font-['Montserrat',sans-serif] text-[11px] text-white/65">
        {item.sub}
      </span>
    </div>
  );
}

export default function StatsRibbon() {
  const [ref, isVisible] = useScrollReveal({ threshold: 0.2 });

  return (
    <section
      ref={ref}
      aria-label="Kalash Vatika at a Glance"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#3d0a11] via-[#58111A] to-[#430b13] px-[4vw] pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      <div
        aria-hidden="true"
        className="royal-pattern-overlay pointer-events-none absolute inset-0 opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-56 w-[min(90vw,860px)] -translate-x-1/2 rounded-full bg-[#d9b25f]/15 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-3 text-[#d9b25f]">
            <span className="h-px w-10 bg-[#d9b25f]/50 sm:w-16" />
            <span className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.26em] text-[#f3d89b]">
              शुभेच्छा का उत्सव • One All-in-One Resort
            </span>
            <span className="h-px w-10 bg-[#d9b25f]/50 sm:w-16" />
          </div>
          <h2 className="mt-3 font-['Cormorant_SC',serif] text-2xl font-semibold tracking-wider text-white sm:text-3xl md:text-4xl">
            One Versatile Resort — Book It for Any Celebration or Program
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {STATS.map((item, idx) => (
            <StatCard key={item.label} item={item} start={isVisible} delay={idx * 80} />
          ))}
        </div>
      </div>
    </section>
  );
}
