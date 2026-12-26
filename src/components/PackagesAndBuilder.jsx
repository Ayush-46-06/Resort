import { useEffect, useState } from "react";
import {
  BRAND,
  PACKAGES,
  QUOTE_ADDONS,
  QUOTE_EVENT_TYPES,
  makeWhatsAppLink,
} from "../data/resortData";
import { api } from "../lib/api";
import Reveal from "./Reveal";

export default function PackagesAndBuilder({ hideHeading = false }) {
  const [packages, setPackages] = useState(PACKAGES);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [eventTypeId, setEventTypeId] = useState("wedding");

  useEffect(() => {
    let active = true;
    api
      .getCatalog()
      .then((res) => {
        if (active && Array.isArray(res.packages) && res.packages.length > 0) {
          setPackages(res.packages);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [guestCount, setGuestCount] = useState(350);
  const [durationDays, setDurationDays] = useState(2);
  const [selectedAddons, setSelectedAddons] = useState([
    "catering",
    "decor",
    "vvip-hall",
  ]);
  const [quoteName, setQuoteName] = useState("");
  const [quoteEmail, setQuoteEmail] = useState("");
  const [quotePhone, setQuotePhone] = useState("");
  const [quoteDate, setQuoteDate] = useState("");
  const [quoteSaving, setQuoteSaving] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const [savedQuote, setSavedQuote] = useState(null);

  const activeEvent =
    QUOTE_EVENT_TYPES.find((t) => t.id === eventTypeId) || QUOTE_EVENT_TYPES[0];

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addonLabels = QUOTE_ADDONS.filter((a) => selectedAddons.includes(a.id)).map(
    (a) => a.label
  );

  const handleSaveQuote = async (e) => {
    e.preventDefault();
    setQuoteError("");
    setQuoteSaving(true);
    try {
      const res = await api.createQuote({
        name: quoteName,
        email: quoteEmail,
        phone: quotePhone,
        eventType: activeEvent.label,
        startDate: quoteDate,
        guestCount,
        days: durationDays,
        addons: addonLabels,
      });
      setSavedQuote(res);
    } catch (err) {
      setQuoteError(err.message || "Could not save your quote right now.");
    } finally {
      setQuoteSaving(false);
    }
  };

  const customWhatsappUrl = makeWhatsAppLink(
    `Hello ${BRAND.name}! Please share a custom quote for booking the resort:\n• Occasion: ${activeEvent.label}\n• Expected Guests: ${guestCount}${guestCount >= 1000 ? "+" : ""}\n• Duration: ${durationDays} ${durationDays === 1 ? "Day" : "Days"}\n• Selected Facilities: ${
      addonLabels.length ? addonLabels.join(", ") : "Standard Venue"
    }`
  );

  return (
    <section
      id="packages"
      className="relative w-full overflow-hidden scroll-mt-20 bg-gradient-to-b from-[#fffaf2] via-[#f7eee0] to-[#f1e4cf] px-[4vw] py-20 text-[#2c1518] sm:py-24"
    >
      <div
        aria-hidden="true"
        className="royal-pattern-light pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Heading */}
        {!hideHeading && (
          <Reveal className="mx-auto max-w-3xl text-center">
            <h2 className="font-['Kaushan_Script',cursive] text-4xl text-[#58111A] sm:text-5xl lg:text-6xl">
              Curated Packages &amp; Custom Builder
            </h2>
            <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-[#5c4245] sm:text-base">
              Pick a ready booking option for our resort below — or build your own checklist of
              on-site facilities in seconds and send it directly to us on WhatsApp.
            </p>
          </Reveal>
        )}

        {/* Signature Package Cards (All White by Default, Selected Turns Royal Maroon) */}
        <div className={`${hideHeading ? "mt-2" : "mt-12"} grid grid-cols-1 gap-7 lg:grid-cols-3`}>
          {packages.map((pkg, idx) => {
            const isSelected = selectedPackageId === pkg.id;
            return (
              <Reveal key={pkg.id} delay={idx * 85} variant="scale">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setSelectedPackageId((prev) => (prev === pkg.id ? null : pkg.id))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedPackageId((prev) => (prev === pkg.id ? null : pkg.id));
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`group gold-shimmer-card relative flex h-full cursor-pointer flex-col justify-between rounded-3xl p-7 transition-all duration-300 hover:-translate-y-1.5 focus:outline-none ${
                    isSelected
                      ? "border-2 border-[#d9b25f] bg-gradient-to-b from-[#58111A] via-[#4a0e16] to-[#2e070c] text-white shadow-[0_28px_70px_rgba(88,17,26,0.35)] ring-2 ring-[#d9b25f]/40"
                      : "border border-[#e0cea8] bg-white text-[#2c1518] shadow-[0_18px_45px_rgba(88,17,26,0.09)] hover:border-[#c9a45c]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-['Montserrat',sans-serif] text-[10px] font-bold uppercase tracking-wider ${
                          isSelected
                            ? "bg-gradient-to-r from-[#f7df9d] to-[#d9b25f] text-[#2c1518]"
                            : "bg-[#f6ecda] text-[#8a6530]"
                        }`}
                      >
                        {isSelected ? `✓ Selected • ${pkg.badge}` : pkg.badge}
                      </span>
                      <span className="text-2xl">{pkg.icon}</span>
                    </div>

                    <h3
                      className={`mt-5 font-['Cormorant_SC',serif] text-2xl font-bold tracking-wide sm:text-3xl ${
                        isSelected ? "text-[#ffe8b3]" : "text-[#58111A]"
                      }`}
                    >
                      {pkg.name}
                    </h3>

                    <p
                      className={`mt-2 font-['Montserrat',sans-serif] text-xs leading-relaxed ${
                        isSelected ? "text-white/80" : "text-[#5f4749]"
                      }`}
                    >
                      {pkg.subtitle}
                    </p>

                    <div
                      className={`mt-4 inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold ${
                        isSelected
                          ? "border border-[#d9b25f]/35 bg-white/10 text-[#f3d89b]"
                          : "border border-[#e7d6b7] bg-[#fcf8f0] text-[#7a541d]"
                      }`}
                    >
                      <span>👥</span>
                      <span>{pkg.idealFor}</span>
                    </div>

                    <ul className="mt-6 space-y-2.5">
                      {(pkg.highlights || []).map((h) => (
                        <li
                          key={h}
                          className={`flex items-start gap-2.5 font-['Montserrat',sans-serif] text-xs leading-snug ${
                            isSelected ? "text-white/90" : "text-[#402629]"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                              isSelected
                                ? "bg-[#d9b25f] text-[#2c1518]"
                                : "bg-[#58111A] text-[#f3d89b]"
                            }`}
                          >
                            ✓
                          </span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={makeWhatsAppLink(
                      `Hello ${BRAND.name}! I am interested in the "${pkg.name}" package (${pkg.idealFor}). Please share pricing & available dates.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={`mt-8 block w-full rounded-full py-3.5 text-center font-['Montserrat',sans-serif] text-xs font-semibold tracking-wider transition-all duration-300 ${
                      isSelected
                        ? "btn-royal-gold text-white shadow-lg"
                        : "border border-[#58111A]/25 bg-[#faf4ea] text-[#58111A] hover:bg-[#58111A] hover:text-white"
                    }`}
                  >
                    Request Custom Quote ↗
                  </a>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Interactive Custom Event Estimate Builder */}
        <Reveal delay={120} className="mt-16">
          <div className="overflow-hidden rounded-[2rem] border border-[#d9b25f]/45 bg-white shadow-[0_28px_75px_rgba(88,17,26,0.14)]">
            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.9fr]">
              {/* Left Controls */}
              <div className="p-6 sm:p-9">
                <span className="font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8a6530]">
                  Interactive Event Planner
                </span>
                <h3 className="mt-1 font-['Cormorant_SC',serif] text-3xl font-bold text-[#58111A] sm:text-4xl">
                  Build Your Own Celebration Checklist
                </h3>

                {/* Step 1: Event Type */}
                <div className="mt-6">
                  <label className="font-['Montserrat',sans-serif] text-xs font-bold uppercase tracking-wider text-[#3b2024]">
                    1. Choose Occasion
                  </label>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {QUOTE_EVENT_TYPES.map((type) => {
                      const active = type.id === eventTypeId;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setEventTypeId(type.id)}
                          className={`cursor-pointer rounded-xl border p-3 text-left transition-all duration-200 ${
                            active
                              ? "border-[#58111A] bg-[#58111A] text-white shadow-md"
                              : "border-[#e6d6b8] bg-[#fdfaf3] text-[#3a1f23] hover:border-[#c9a45c]"
                          }`}
                        >
                          <span className="block font-['Montserrat',sans-serif] text-xs font-bold leading-snug">
                            {type.label}
                          </span>
                          <span
                            className={`mt-0.5 block font-['Montserrat',sans-serif] text-[10px] ${
                              active ? "text-[#f3d89b]" : "text-[#7c615f]"
                            }`}
                          >
                            {type.baseNote}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Sliders */}
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#ece0cb] bg-[#fdfaf3] p-4">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="quote-guests"
                        className="font-['Montserrat',sans-serif] text-xs font-bold text-[#3b2024]"
                      >
                        2. Expected Guests
                      </label>
                      <span className="font-['Cormorant_SC',serif] text-xl font-bold text-[#58111A]">
                        {guestCount}
                        {guestCount >= 1000 ? "+" : ""}
                      </span>
                    </div>
                    <input
                      id="quote-guests"
                      type="range"
                      min={30}
                      max={1000}
                      step={10}
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="mt-3 w-full cursor-pointer accent-[#58111A]"
                    />
                    <div className="mt-1 flex justify-between font-['Montserrat',sans-serif] text-[10px] text-[#7c615f]">
                      <span>30</span>
                      <span>500</span>
                      <span>1000+</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#ece0cb] bg-[#fdfaf3] p-4">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="quote-days"
                        className="font-['Montserrat',sans-serif] text-xs font-bold text-[#3b2024]"
                      >
                        3. Event Duration
                      </label>
                      <span className="font-['Cormorant_SC',serif] text-xl font-bold text-[#58111A]">
                        {durationDays} {durationDays === 1 ? "Day" : "Days"}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDurationDays(d)}
                          className={`cursor-pointer rounded-lg py-1.5 font-['Montserrat',sans-serif] text-xs font-semibold transition-all ${
                            durationDays === d
                              ? "bg-[#58111A] text-[#f3d89b] shadow-sm"
                              : "border border-[#e3d2b0] bg-white text-[#58111A] hover:border-[#c9a45c]"
                          }`}
                        >
                          {d}D
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Step 3: Toggle Add-ons */}
                <div className="mt-6">
                  <label className="font-['Montserrat',sans-serif] text-xs font-bold uppercase tracking-wider text-[#3b2024]">
                    4. Toggle Included Facilities ({selectedAddons.length} Selected)
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {QUOTE_ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 font-['Montserrat',sans-serif] text-xs font-medium transition-all duration-200 ${
                            active
                              ? "border-[#c9a45c] bg-[#f7ecda] text-[#58111A] shadow-sm ring-1 ring-[#c9a45c]/50"
                              : "border-[#e6dac3] bg-white text-[#695255] hover:border-[#c9a45c]"
                          }`}
                        >
                          <span>{addon.icon}</span>
                          <span>{addon.label}</span>
                          {active && <span className="text-[#8a6530] font-bold">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Live Summary Card */}
              <div className="relative flex flex-col justify-between bg-gradient-to-br from-[#4d0d15] via-[#58111A] to-[#2c060b] p-6 text-white sm:p-9">
                <div
                  aria-hidden="true"
                  className="royal-pattern-overlay pointer-events-none absolute inset-0 opacity-40"
                />

                <div className="relative z-10">
                  <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f3d89b]">
                    Live Summary Preview
                  </p>
                  <h4 className="mt-1 font-['Kaushan_Script',cursive] text-3xl text-white">
                    {activeEvent.label}
                  </h4>

                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#d9b25f]/30 bg-black/25 p-4 backdrop-blur-sm">
                    <div>
                      <span className="block font-['Montserrat',sans-serif] text-[10px] uppercase tracking-wider text-white/60">
                        Guests
                      </span>
                      <span className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#f3d89b]">
                        {guestCount}
                        {guestCount >= 1000 ? "+" : ""}
                      </span>
                    </div>
                    <div>
                      <span className="block font-['Montserrat',sans-serif] text-[10px] uppercase tracking-wider text-white/60">
                        Duration
                      </span>
                      <span className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#f3d89b]">
                        {durationDays} {durationDays === 1 ? "Day" : "Days"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                      Selected Facilities
                    </p>
                    <ul className="mt-2.5 space-y-1.5">
                      {addonLabels.length > 0 ? (
                        addonLabels.map((lbl) => (
                          <li
                            key={lbl}
                            className="flex items-center gap-2 font-['Montserrat',sans-serif] text-xs text-white/90"
                          >
                            <span className="text-[#f3d89b]">◆</span>
                            <span>{lbl}</span>
                          </li>
                        ))
                      ) : (
                        <li className="font-['Montserrat',sans-serif] text-xs text-white/65 italic">
                          Select any add-ons on the left to include them in your inquiry.
                        </li>
                      )}
                    </ul>
                  </div>
                </div>

                <div className="relative z-10 mt-6 space-y-2.5">
                  <form onSubmit={handleSaveQuote} className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={quoteName}
                        onChange={(e) => setQuoteName(e.target.value)}
                        placeholder="Your Name *"
                        aria-label="Your Name"
                        className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-white placeholder-white/60 outline-none focus:border-[#f3d89b]"
                      />
                      <input
                        type="tel"
                        required
                        value={quotePhone}
                        onChange={(e) => setQuotePhone(e.target.value)}
                        placeholder="Phone Number *"
                        aria-label="Phone Number"
                        className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-white placeholder-white/60 outline-none focus:border-[#f3d89b]"
                      />
                    </div>
                    <input
                      type="email"
                      required
                      value={quoteEmail}
                      onChange={(e) => setQuoteEmail(e.target.value)}
                      placeholder="Email Address * (Quotation sent here)"
                      aria-label="Email Address"
                      className="w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-white placeholder-white/60 outline-none focus:border-[#f3d89b]"
                    />
                    <input
                      type="date"
                      value={quoteDate}
                      onChange={(e) => setQuoteDate(e.target.value)}
                      aria-label="Preferred Event Date"
                      className="w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 font-['Montserrat',sans-serif] text-xs text-white outline-none focus:border-[#f3d89b]"
                    />

                    {quoteError && (
                      <p className="rounded-lg bg-red-950/70 px-3 py-1.5 font-['Montserrat',sans-serif] text-[11px] text-red-200 border border-red-400/40">
                        {quoteError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={quoteSaving}
                      className="btn-royal-gold block w-full cursor-pointer rounded-full py-3.5 text-center font-['Montserrat',sans-serif] text-xs font-semibold tracking-wider text-white shadow-lg disabled:opacity-60"
                    >
                      {quoteSaving ? "Sending Request..." : "Request Official Quotation"}
                    </button>

                    <a
                      href={customWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full rounded-full border border-white/30 py-2.5 text-center font-['Montserrat',sans-serif] text-xs font-medium text-white transition-colors hover:border-[#f3d89b] hover:text-[#f3d89b]"
                    >
                      Or Send Directly on WhatsApp ↗
                    </a>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Unified Thank-You Quotation Modal */}
      {savedQuote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quotation Request Received"
          onClick={() => setSavedQuote(null)}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise relative w-full max-w-md rounded-3xl border border-[#d9b25f]/55 bg-[#fffaf1] p-7 text-center text-[#2c1518] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSavedQuote(null)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#58111A]/20 text-sm text-[#58111A] hover:bg-[#58111A] hover:text-white"
            >
              ✕
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#2f9c62] to-[#1c6d42] text-white shadow-lg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" className="h-7 w-7">
                <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <p className="mt-4 font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Details Received • Within 24 Hours
            </p>
            <h3 className="mt-1 font-['Kaushan_Script',cursive] text-3xl text-[#58111A]">
              Thank You for Your Request!
            </h3>
            <p className="mt-2 font-['Montserrat',sans-serif] text-xs leading-relaxed text-[#5c4346]">
              Dear <strong>{savedQuote.quote.name}</strong>, we have received your details and will
              send you your customized quotation <strong>within 24 hours</strong>.
              {savedQuote.quote.email && (
                <>
                  {" "}
                  A confirmation email has been sent to{" "}
                  <strong className="text-[#58111A]">{savedQuote.quote.email}</strong>.
                </>
              )}
            </p>

            <div className="mx-auto mt-5 max-w-xs rounded-2xl border border-[#c9a45c]/55 bg-white px-5 py-3.5">
              <span className="block font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a6530]">
                Quotation Reference ID
              </span>
              <span className="mt-1 block font-['Cormorant_SC',serif] text-2xl font-bold tracking-widest text-[#58111A]">
                {savedQuote.quote.reference}
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={savedQuote.whatsappUrl || customWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-royal-gold flex-1 rounded-full py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
              >
                Share on WhatsApp ↗
              </a>
              <button
                type="button"
                onClick={() => setSavedQuote(null)}
                className="cursor-pointer rounded-full border border-[#58111A]/25 bg-white px-6 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
