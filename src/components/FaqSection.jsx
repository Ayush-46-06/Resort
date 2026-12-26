import { useState } from "react";
import { FAQS } from "../data/resortData";
import Reveal from "./Reveal";

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section
      id="faq"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#fffaf1] to-[#f4ead9] px-[4vw] py-20 text-[#2c1518]"
    >
      <div className="mx-auto max-w-4xl">
        <Reveal className="text-center">
          <p className="font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#8a6530]">
            Quick Answers
          </p>
          <h2 className="mt-2 font-['Kaushan_Script',cursive] text-4xl text-[#58111A] sm:text-5xl">
            Frequently Asked Questions
          </h2>
        </Reveal>

        <div className="mt-10 space-y-3.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <Reveal key={item.q} delay={idx * 45}>
                <div
                  className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? "border-[#c9a45c] bg-white shadow-[0_14px_34px_rgba(88,17,26,0.1)]"
                      : "border-[#e5d6ba] bg-white/80 hover:border-[#c9a45c]/70"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="font-['Montserrat',sans-serif] text-sm font-bold text-[#3b1c20] sm:text-[15px]">
                      {item.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c9a45c]/45 text-lg font-medium text-[#58111A] transition-transform duration-300 ${
                        isOpen ? "rotate-45 bg-[#58111A] text-[#f3d89b]" : "bg-[#faf4ea]"
                      }`}
                    >
                      +
                    </span>
                  </button>

                  <div
                    className={`grid transition-all duration-350 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-[#f0e5d1] px-5 pb-5 pt-3.5 font-['Montserrat',sans-serif] text-xs leading-relaxed text-[#5c4346] sm:px-6 sm:text-sm">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
