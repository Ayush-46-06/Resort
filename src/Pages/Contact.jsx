import { useEffect, useState } from "react";
import { BRAND, SERVICE_THEMES, makeWhatsAppLink } from "../data/resortData";
import { api } from "../lib/api";

const GUEST_OPTIONS = [
  "Under 50 Guests",
  "50 – 100 Guests",
  "100 – 250 Guests",
  "250 – 500 Guests",
  "500 – 800 Guests",
  "800+ Guests",
];

function CornerOrnament({ pos }) {
  const map = {
    tl: "top-3 left-3 border-t-2 border-l-2 rounded-tl-md",
    tr: "top-3 right-3 border-t-2 border-r-2 rounded-tr-md",
    bl: "bottom-3 left-3 border-b-2 border-l-2 rounded-bl-md",
    br: "bottom-3 right-3 border-b-2 border-r-2 rounded-br-md",
  };
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute h-5 w-5 border-[#d9b25f]/55 ${map[pos]}`}
    />
  );
}

export default function Contact() {
  const [themes, setThemes] = useState(SERVICE_THEMES);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceTheme, setServiceTheme] = useState(SERVICE_THEMES[0].title);
  const [guests, setGuests] = useState("100 – 250 Guests");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedInquiry, setSavedInquiry] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getCatalog()
      .then((res) => {
        if (active && Array.isArray(res.themes) && res.themes.length > 0) {
          setThemes(res.themes);
          setServiceTheme(res.themes[0].title);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await api.createInquiry({
        name,
        email,
        phone,
        serviceTheme,
        guests,
        description,
      });
      setSavedInquiry(res);
      setName("");
      setEmail("");
      setPhone("");
      setDescription("");
    } catch (err) {
      setErrorMsg(err.message || "Could not submit your inquiry right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#23060a] via-[#f8f1e4] to-[#f2e6d0] text-[#2c1518]">
      {/* Royal Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1e0508] via-[#4a0e16] to-[#34080e] px-[4vw] pb-24 pt-32 text-center text-white sm:pb-28 sm:pt-36">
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
            Contact &amp; Inquiry Desk
          </h1>

          <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/82 sm:text-base">
            Have a question about weddings, pool parties, AC halls, catering, or training programs?
            Send us an inquiry and our management team will call you back promptly.
          </p>
        </div>
      </section>

      {/* Main Split Section */}
      <section className="relative z-20 mx-auto -mt-14 max-w-6xl px-[4vw] pb-20">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.2fr_0.85fr]">
          {/* Left: Inquiry Form */}
          <div className="rounded-[2rem] border border-[#e0cea8] bg-[#fffdf9] p-6 shadow-[0_28px_70px_rgba(44,12,16,0.14)] sm:p-9">
            {savedInquiry ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#2f9c62] to-[#1c6d42] text-white shadow-lg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" className="h-8 w-8">
                    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>

                <p className="mt-4 font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Inquiry Received • Within 24 Hours
                </p>
                <h2 className="mt-2 font-['Kaushan_Script',cursive] text-4xl text-[#58111A]">
                  We Received Your Inquiry!
                </h2>
                <p className="mx-auto mt-2 max-w-md font-['Montserrat',sans-serif] text-xs leading-relaxed text-[#5c4346] sm:text-sm">
                  Thank you, <strong>{savedInquiry.inquiry.name}</strong>! We have received your
                  inquiry and will get back to you <strong>within 24 hours</strong>.
                  {savedInquiry.inquiry.email && (
                    <>
                      {" "}
                      A confirmation email has been sent to{" "}
                      <strong className="text-[#58111A]">{savedInquiry.inquiry.email}</strong>.
                    </>
                  )}
                </p>

                <div className="mx-auto mt-6 max-w-xs rounded-2xl border border-[#c9a45c]/55 bg-[#fdf8ee] px-6 py-4">
                  <span className="block font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6530]">
                    Inquiry Reference ID
                  </span>
                  <span className="mt-1 block font-['Cormorant_SC',serif] text-3xl font-bold tracking-widest text-[#58111A]">
                    {savedInquiry.inquiry.reference}
                  </span>
                </div>

                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <a
                    href={savedInquiry.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-royal-gold rounded-full px-7 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
                  >
                    Share on WhatsApp ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setSavedInquiry(null)}
                    className="cursor-pointer rounded-full border border-[#58111A]/25 bg-white px-6 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <>
                <span className="font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#8a6530]">
                  Inquiry Form
                </span>
                <h2 className="mt-1 font-['Cormorant_SC',serif] text-3xl font-bold text-[#58111A] sm:text-4xl">
                  Tell Us About Your Event
                </h2>
                <p className="mt-1.5 font-['Montserrat',sans-serif] text-xs text-[#644c4f]">
                  Fill in your details below — we&apos;ll save your request directly and follow up
                  with availability and customized options.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4 font-['Montserrat',sans-serif] text-xs">
                  {/* Name */}
                  <div>
                    <label htmlFor="contact-name" className="block font-semibold text-[#3b1c20]">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rajesh Verma"
                      className="mt-1.5 w-full rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-3 text-xs text-[#2c1518] outline-none transition-all focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                    />
                  </div>

                  {/* Email + Phone */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-email" className="block font-semibold text-[#3b1c20]">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-3 text-xs text-[#2c1518] outline-none transition-all focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="block font-semibold text-[#3b1c20]">
                        Phone Number *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="mt-1.5 w-full rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-3 text-xs text-[#2c1518] outline-none transition-all focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                      />
                    </div>
                  </div>

                  {/* Service Theme + Number of Guests */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-theme" className="block font-semibold text-[#3b1c20]">
                        Service Theme *
                      </label>
                      <select
                        id="contact-theme"
                        required
                        value={serviceTheme}
                        onChange={(e) => setServiceTheme(e.target.value)}
                        className="mt-1.5 w-full cursor-pointer rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-3 text-xs text-[#2c1518] outline-none transition-all focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                      >
                        {themes.map((t) => (
                          <option key={t.id} value={t.title}>
                            {t.title}
                          </option>
                        ))}
                        <option value="Full Resort Booking">Full Resort Booking</option>
                        <option value="Other Inquiry">Other Inquiry</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="contact-guests" className="block font-semibold text-[#3b1c20]">
                        Number of Guests *
                      </label>
                      <select
                        id="contact-guests"
                        required
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="mt-1.5 w-full cursor-pointer rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-3 text-xs text-[#2c1518] outline-none transition-all focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                      >
                        {GUEST_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Description (Optional) */}
                  <div>
                    <label htmlFor="contact-desc" className="block font-semibold text-[#3b1c20]">
                      Description <span className="font-normal text-[#8b7375]">(Optional)</span>
                    </label>
                    <textarea
                      id="contact-desc"
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Share preferred dates, catering ideas, floral theme, or any special requests..."
                      className="mt-1.5 w-full resize-none rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-3 text-xs text-[#2c1518] outline-none transition-all focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                    />
                  </div>

                  {errorMsg && (
                    <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                      {errorMsg}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-royal-gold flex-1 cursor-pointer rounded-full px-7 py-3.5 text-sm font-semibold tracking-wider text-white shadow-[0_12px_28px_rgba(169,123,59,0.38)] disabled:opacity-60"
                    >
                      {submitting ? "Sending Inquiry..." : "Submit Inquiry →"}
                    </button>
                    <a
                      href={makeWhatsAppLink(
                        `Hello ${BRAND.name}! I would like to inquire about ${serviceTheme} for approx. ${guests}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-[#58111A]/25 bg-white px-6 py-3.5 text-center text-xs font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
                    >
                      WhatsApp ↗
                    </a>
                  </div>
                </form>
              </>
            )}
          </div>

          {/* Right: Royal Contact Details & Map */}
          <aside className="space-y-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#d9b25f]/45 bg-gradient-to-br from-[#34090f] via-[#4d0d15] to-[#1d0508] p-7 text-white shadow-[0_28px_70px_rgba(32,6,10,0.35)]">
              <CornerOrnament pos="tl" />
              <CornerOrnament pos="tr" />
              <CornerOrnament pos="bl" />
              <CornerOrnament pos="br" />

              <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f3d89b]">
                Reach Us Directly
              </p>
              <h3 className="mt-1 font-['Cormorant_SC',serif] text-3xl font-bold text-white">
                Visit Kalash Vatika
              </h3>

              <ul className="mt-6 space-y-4 font-['Montserrat',sans-serif] text-xs">
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d9b25f]/40 bg-white/10 text-base">
                    📍
                  </span>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#f3d89b]">
                      Address
                    </span>
                    <span className="mt-0.5 block leading-relaxed text-white/90">
                      {BRAND.location}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d9b25f]/40 bg-white/10 text-base">
                    📞
                  </span>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#f3d89b]">
                      Phone &amp; Bookings
                    </span>
                    <a
                      href={BRAND.phoneHref}
                      className="mt-0.5 block text-sm font-bold text-white hover:text-[#f3d89b]"
                    >
                      {BRAND.phoneDisplay}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d9b25f]/40 bg-white/10 text-base">
                    👤
                  </span>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#f3d89b]">
                      Managing Director
                    </span>
                    <span className="mt-0.5 block font-semibold text-white">
                      {BRAND.director}
                    </span>
                  </div>
                </li>
              </ul>

              <div className="mt-7 flex flex-wrap gap-2.5">
                <a
                  href={BRAND.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-gold rounded-full px-5 py-2.5 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
                >
                  Google Maps ↗
                </a>
                <a
                  href={makeWhatsAppLink(`Hello ${BRAND.name}! I'd like to talk to your team.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/30 px-5 py-2.5 font-['Montserrat',sans-serif] text-xs font-medium text-white hover:border-[#f3d89b] hover:text-[#f3d89b]"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            {/* Embedded Map */}
            <div className="overflow-hidden rounded-[2rem] border border-[#e0cea8] bg-white shadow-md">
              <iframe
                title="Kalash Vatika Resort Location Map"
                src="https://maps.google.com/maps?q=Kalash+Vatika+Resort+Gorakhpur&t=&z=13&ie=UTF8&iwloc=&output=embed"
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
