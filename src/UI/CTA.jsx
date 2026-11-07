import React from "react";

export default function CTA({ title, description, buttons = [] }) {
  return (
    <section className="relative w-full overflow-hidden bg-[#58111A] py-24 px-6 text-center">
      <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
        {/* Main Headline */}
        <h2 className="font-['Cormorant_SC',serif] text-4xl font-semibold uppercase tracking-wide text-white sm:text-5xl md:text-6xl">
          {title}
        </h2>

        {/* Decorative Divider */}
        <div className="my-6 flex items-center justify-center gap-2 text-[#d9b25f]">
          <span className="h-px w-16 bg-[#d9b25f]/50 sm:w-24"></span>
          <span className="text-xs">⸻◆⸻</span>
          <span className="h-px w-16 bg-[#d9b25f]/50 sm:w-24"></span>
        </div>

        {/* Subtext */}
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base md:text-lg">
            {description}
          </p>
        )}

        {/* Dynamic Buttons */}
        {buttons.length > 0 && (
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            {buttons.map((btn, index) => {
              // Primary button styling (solid gold)
              if (btn.variant === "primary") {
                return (
                  <a
                    key={index}
                    href={btn.href}
                    target={btn.target}
                    rel={btn.rel}
                    className="w-full rounded-full bg-gradient-to-b from-[#d4b46a] to-[#a88245] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_0_15px_rgba(217,178,95,0.3)] transition-transform hover:-translate-y-0.5 sm:w-auto sm:text-base"
                  >
                    {btn.label}
                  </a>
                );
              }
              
              // Secondary button styling (outline)
              return (
                <a
                  key={index}
                  href={btn.href}
                  target={btn.target}
                  rel={btn.rel}
                  className="w-full rounded-full border border-white/40 px-8 py-3.5 text-sm font-medium text-white transition-colors hover:border-[#d9b25f] hover:text-[#d9b25f] sm:w-auto sm:text-base"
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