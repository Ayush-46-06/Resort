import React from "react";

export default function CTA({ title, description, buttons = [] }) {
  return (
    <section className="relative w-full overflow-hidden bg-[#58111A] py-16 px-6 text-center group">
      {/* Interactive background glow on hover */}
      <div className="absolute inset-0 bg-black/10 pointer-events-none transition-opacity duration-500 group-hover:opacity-50"></div>

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
        
        {/* Main Headline - Slightly smaller */}
        <h2 className="font-['Cormorant_SC',serif] text-3xl font-semibold uppercase tracking-wide text-white sm:text-4xl md:text-5xl transition-transform duration-300 group-hover:scale-[1.02]">
          {title}
        </h2>

        {/* Decorative Divider - Tighter margins */}
        <div className="my-4 flex items-center justify-center gap-2 text-[#d9b25f]">
          <span className="h-px w-12 bg-[#d9b25f]/50 sm:w-16"></span>
          <span className="text-[10px]">⸻◆⸻</span>
          <span className="h-px w-12 bg-[#d9b25f]/50 sm:w-16"></span>
        </div>

        {/* Subtext */}
        {description && (
          <p className="max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            {description}
          </p>
        )}

        {/* Dynamic Buttons */}
        {buttons.length > 0 && (
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            {buttons.map((btn, index) => {
               
              if (btn.variant === "primary") {
                return (
                  <a
                    key={index}
                    href={btn.href}
                    target={btn.target}
                    rel={btn.rel}
                    className="w-full rounded-full bg-gradient-to-b from-[#d4b46a] to-[#a88245] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#d9b25f]/30 active:scale-95 sm:w-auto"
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
                  className="w-full rounded-full border border-white/40 px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:border-[#d9b25f] hover:bg-[#d9b25f]/10 hover:text-[#d9b25f] active:scale-95 sm:w-auto"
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