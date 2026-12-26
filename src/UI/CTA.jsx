export default function CTA({ title, description, buttons = [] }) {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#470b13] via-[#58111A] to-[#2d070c] px-6 py-24 text-center">
      <div
        aria-hidden="true"
        className="royal-pattern-overlay pointer-events-none absolute inset-0 opacity-45"
      />
      <div
        aria-hidden="true"
        className="animate-subtle-glow pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[min(92vw,800px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d9b25f]/15 blur-[130px]"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
        <span className="font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#f3d89b]">
          Reserve Your Preferred Date
        </span>

        {/* Main Headline */}
        <h2 className="mt-3 font-['Cormorant_SC',serif] text-3xl font-semibold uppercase tracking-wide text-white sm:text-5xl md:text-[3.35rem] leading-tight">
          {title}
        </h2>

        {/* Decorative Divider */}
        <div className="my-6 flex items-center justify-center gap-2 text-[#d9b25f]">
          <span className="h-px w-16 bg-[#d9b25f]/55 sm:w-24" />
          <span className="text-xs">⸻◆⸻</span>
          <span className="h-px w-16 bg-[#d9b25f]/55 sm:w-24" />
        </div>

        {/* Subtext */}
        {description && (
          <p className="max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/85 sm:text-base md:text-lg">
            {description}
          </p>
        )}

        {/* Dynamic Buttons */}
        {buttons.length > 0 && (
          <div className="mt-10 flex w-full flex-col items-center justify-center gap-3.5 sm:w-auto sm:flex-row sm:gap-5">
            {buttons.map((btn, index) => {
              if (btn.variant === "primary") {
                return (
                  <a
                    key={index}
                    href={btn.href}
                    target={btn.target}
                    rel={btn.rel}
                    className="btn-royal-gold w-full rounded-full px-8 py-3.5 font-['Montserrat',sans-serif] text-sm font-semibold text-white shadow-[0_0_24px_rgba(217,178,95,0.35)] sm:w-auto sm:text-base"
                  >
                    {btn.label}
                  </a>
                );
              }

              return (
                <a
                  key={index}
                  href={btn.href}
                  target={btn.target}
                  rel={btn.rel}
                  className="w-full rounded-full border border-white/40 bg-white/5 px-8 py-3.5 font-['Montserrat',sans-serif] text-sm font-medium text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#f3d89b] hover:bg-white/12 hover:text-[#f3d89b] sm:w-auto sm:text-base"
                >
                  {btn.label}
                </a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
