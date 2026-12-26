import { useEffect, useState } from "react";
import { BRAND, QUOTE_ADDONS, makeWhatsAppLink } from "../data/resortData";
import { api } from "../lib/api";

const OCCASIONS = [
  {
    id: "wedding",
    label: "Wedding Ceremonies & Events",
    short: "Wedding",
    icon: "💍",
    image: "/images/hero/royal-weddings.jpg",
    note: "Lawns, Mandap & AC Hall",
  },
  {
    id: "reception",
    label: "Weddings, Receptions & Farewell Ceremonies",
    short: "Reception / Farewell",
    icon: "🎉",
    image: "/images/events/royal-reception.jpg",
    note: "Grand Stage & Dining",
  },
  {
    id: "roka",
    label: "Bride Viewing (Roka) & Engagement Ceremonies",
    short: "Roka / Engagement",
    icon: "🌸",
    image: "/images/events/haldi-courtyard.jpg",
    note: "Garden & VVIP Lounge",
  },
  {
    id: "pool",
    label: "Swimming Pool & Pool Parties",
    short: "Pool Party",
    icon: "🏊",
    image: "/images/hero/pool-oasis.jpg",
    note: "Pool Deck, DJ & Cabanas",
  },
  {
    id: "birthday",
    label: "Birthday & Anniversary Parties",
    short: "Birthday / Anniversary",
    icon: "🎂",
    image: "/images/events/sangeet-night.jpg",
    note: "Decor, Music & Feast",
  },
  {
    id: "family",
    label: "Family Parties & Get-Togethers",
    short: "Family Gathering",
    icon: "👨‍👩‍👧‍👦",
    image: "/images/events/mehendi-garden.jpg",
    note: "Green Park & Courtyard",
  },
  {
    id: "conference",
    label: "Meeting Halls & Conference Facilities",
    short: "Meeting / Conference",
    icon: "🏢",
    image: "/images/services/seminar-hall.jpg",
    note: "AC Hall, AV & Wi-Fi",
  },
  {
    id: "training",
    label: "Education, Study & Safety Training",
    short: "Education / Training",
    icon: "🎓",
    image: "/images/services/safety-training.jpg",
    note: "Seminars, Library & Drills",
  },
];

const GUEST_RANGES = [
  "30 – 100 Guests",
  "100 – 250 Guests",
  "250 – 500 Guests",
  "500 – 800 Guests",
  "800+ Guests",
];

const DAY_OPTIONS = [1, 2, 3, 4, 5, 7];

function formatDisplayDate(isoDate) {
  if (!isoDate) return "Flexible Dates";
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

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

export default function Book({ onNavigate }) {
  const [selectedOccasionId, setSelectedOccasionId] = useState("wedding");
  const [startDate, setStartDate] = useState("");
  const [days, setDays] = useState(2);
  const [guests, setGuests] = useState("250 – 500 Guests");
  const [selectedFacilities, setSelectedFacilities] = useState([
    "catering",
    "decor",
    "vvip-hall",
  ]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [availability, setAvailability] = useState(null);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const [todayIso] = useState(() => new Date().toISOString().split("T")[0]);

  const activeOccasion =
    OCCASIONS.find((o) => o.id === selectedOccasionId) || OCCASIONS[0];

  const facilityLabels = QUOTE_ADDONS.filter((a) =>
    selectedFacilities.includes(a.id)
  ).map((a) => a.label);

  useEffect(() => {
    if (!startDate) return undefined;
    let active = true;
    const timer = setTimeout(() => {
      setCheckingAvail(true);
      api
        .checkAvailability(startDate, days)
        .then((res) => {
          if (active) setAvailability(res);
        })
        .catch(() => {
          if (active) setAvailability(null);
        })
        .finally(() => {
          if (active) setCheckingAvail(false);
        });
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [startDate, days]);

  const toggleFacility = (id) => {
    setSelectedFacilities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    const combinedNotes = [
      facilityLabels.length
        ? `Requested Facilities: ${facilityLabels.join(", ")}`
        : "",
      notes.trim(),
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      const res = await api.createBooking({
        name,
        phone,
        email,
        eventType: activeOccasion.label,
        startDate,
        days,
        guests,
        notes: combinedNotes,
      });
      setConfirmation({
        ...res,
        facilities: facilityLabels,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrorMsg(err.message || "Could not submit your booking request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmation(null);
    setNotes("");
    setErrorMsg("");
  };

  const directWhatsappUrl = makeWhatsAppLink(
    `Hello ${BRAND.name}! I would like to book the resort.\n• Occasion: ${activeOccasion.label}\n• Date: ${formatDisplayDate(
      startDate
    )}\n• Duration: ${days} ${days === 1 ? "Day" : "Days"}\n• Guests: ${guests}${
      facilityLabels.length ? `\n• Facilities: ${facilityLabels.join(", ")}` : ""
    }`
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#23060a] via-[#f8f1e4] to-[#f2e6d0] text-[#2c1518]">
      {/* ============ CINEMATIC ROYAL HEADER ============ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#210509] via-[#4a0e16] to-[#34080e] px-[4vw] pb-24 pt-32 text-center text-white sm:pb-28 sm:pt-36">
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
            Reserve Kalash Vatika Resort
          </h1>

          <p className="mx-auto mt-3 max-w-2xl font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/82 sm:text-base">
            Check live date availability, choose your occasion and on-site facilities, and
            receive an instant booking reference ID — all in under a minute.
          </p>
        </div>
      </section>

      {/* ============ MAIN BOOKING WORKSPACE ============ */}
      <section className="relative z-20 mx-auto -mt-14 max-w-6xl px-[4vw] pb-20">
        {confirmation ? (
          /* ---------- CONFIRMATION VIEW ---------- */
          <div className="animate-modal-rise relative mx-auto max-w-2xl overflow-hidden rounded-[2rem] border border-[#d9b25f]/55 bg-gradient-to-br from-[#34090f] via-[#4a0e16] to-[#1e0508] p-8 text-center text-white shadow-[0_32px_90px_rgba(32,6,10,0.45)] sm:p-12">
            <CornerOrnament pos="tl" />
            <CornerOrnament pos="tr" />
            <CornerOrnament pos="bl" />
            <CornerOrnament pos="br" />

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#2f9c62] to-[#1c6d42] text-white shadow-[0_12px_30px_rgba(47,156,98,0.45)]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" className="h-8 w-8">
                <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <p className="mt-5 font-['Montserrat',sans-serif] text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f3d89b]">
              Booking Received • Confirmation Sent
            </p>
            <h2 className="mt-2 font-['Kaushan_Script',cursive] text-4xl text-white sm:text-5xl">
              Thank You for Booking!
            </h2>
            <p className="mx-auto mt-3 max-w-lg font-['Montserrat',sans-serif] text-sm leading-relaxed text-white/85">
              Dear <strong>{confirmation.booking.name}</strong>, we have received your booking
              details and our team will contact you <strong>within 24 hours</strong>.
              {confirmation.booking.email && (
                <>
                  {" "}
                  A confirmation email with your full details has been sent to{" "}
                  <strong className="text-[#f3d89b]">{confirmation.booking.email}</strong>.
                </>
              )}
            </p>

            {/* Reference ID Plaque */}
            <div className="mx-auto mt-7 max-w-sm rounded-2xl border border-[#d9b25f]/60 bg-black/30 px-6 py-4 backdrop-blur-md">
              <span className="block font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f3d89b]">
                Booking Reference ID
              </span>
              <span className="mt-1 block font-['Cormorant_SC',serif] text-3xl font-bold tracking-[0.16em] text-white">
                {confirmation.booking.reference}
              </span>
            </div>

            {/* Summary Grid */}
            <dl className="mt-7 grid grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-white/[0.06] p-5 text-left font-['Montserrat',sans-serif] text-xs sm:grid-cols-4">
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#f3d89b]">Occasion</dt>
                <dd className="mt-1 font-semibold text-white">{activeOccasion.short}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#f3d89b]">Start Date</dt>
                <dd className="mt-1 font-semibold text-white">
                  {confirmation.booking.startDate || "Flexible"}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#f3d89b]">Duration</dt>
                <dd className="mt-1 font-semibold text-white">
                  {confirmation.booking.days} {confirmation.booking.days === 1 ? "Day" : "Days"}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#f3d89b]">Guests</dt>
                <dd className="mt-1 font-semibold text-white">{confirmation.booking.guests}</dd>
              </div>
            </dl>

            {confirmation.facilities?.length > 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {confirmation.facilities.map((f) => (
                  <span
                    key={f}
                    className="rounded-full border border-[#d9b25f]/35 bg-[#d9b25f]/15 px-3 py-1 font-['Montserrat',sans-serif] text-[10.5px] font-medium text-[#ffe8b3]"
                  >
                    ◆ {f}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={confirmation.whatsappUrl || directWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-royal-gold rounded-full px-7 py-3.5 font-['Montserrat',sans-serif] text-xs font-semibold tracking-wider text-white"
              >
                Send Reference on WhatsApp ↗
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="cursor-pointer rounded-full border border-white/30 bg-white/8 px-6 py-3.5 font-['Montserrat',sans-serif] text-xs font-semibold text-white transition-colors hover:border-[#f3d89b] hover:text-[#f3d89b]"
              >
                Print Summary
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="cursor-pointer rounded-full border border-white/25 px-6 py-3.5 font-['Montserrat',sans-serif] text-xs font-medium text-white/85 transition-colors hover:text-white"
              >
                New Booking
              </button>
            </div>
          </div>
        ) : (
          /* ---------- SPLIT BOOKING FORM + STICKY SUMMARY ---------- */
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.35fr_0.85fr]">
            {/* Left Form Card */}
            <form
              onSubmit={handleSubmit}
              className="rounded-[2rem] border border-[#e0cea8] bg-[#fffdf9] p-6 shadow-[0_28px_70px_rgba(44,12,16,0.14)] sm:p-9"
            >
              {/* STEP 1: Occasion */}
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#58111A] font-['Montserrat',sans-serif] text-xs font-bold text-[#f3d89b]">
                    1
                  </span>
                  <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                    Select Your Occasion or Purpose
                  </h2>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {OCCASIONS.map((item) => {
                    const active = item.id === selectedOccasionId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedOccasionId(item.id)}
                        className={`group flex cursor-pointer flex-col items-start rounded-2xl border p-3 text-left transition-all duration-250 ${
                          active
                            ? "border-[#58111A] bg-gradient-to-br from-[#58111A] to-[#39090f] text-white shadow-[0_10px_24px_rgba(88,17,26,0.28)]"
                            : "border-[#e6d6b8] bg-[#fdf9f1] text-[#2c1518] hover:-translate-y-0.5 hover:border-[#c9a45c] hover:bg-white"
                        }`}
                      >
                        <span className="text-lg">{item.icon}</span>
                        <span className="mt-1.5 font-['Montserrat',sans-serif] text-[11.5px] font-bold leading-snug">
                          {item.short}
                        </span>
                        <span
                          className={`mt-0.5 font-['Montserrat',sans-serif] text-[9.5px] leading-tight ${
                            active ? "text-[#f3d89b]" : "text-[#7a615f]"
                          }`}
                        >
                          {item.note}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 2: Date, Duration, Guests */}
              <div className="mt-9 border-t border-[#efe4cf] pt-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#58111A] font-['Montserrat',sans-serif] text-xs font-bold text-[#f3d89b]">
                    2
                  </span>
                  <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                    Date, Duration &amp; Guest Count
                  </h2>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="book-page-date"
                      className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#3b1c20]"
                    >
                      Start Date
                    </label>
                    <input
                      id="book-page-date"
                      type="date"
                      min={todayIso}
                      value={startDate}
                      onChange={(e) => {
                        const next = e.target.value;
                        setStartDate(next);
                        if (!next) setAvailability(null);
                      }}
                      className="mt-1.5 w-full rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="book-page-days"
                      className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#3b1c20]"
                    >
                      No. of Days
                    </label>
                    <select
                      id="book-page-days"
                      value={days}
                      onChange={(e) => setDays(Number(e.target.value))}
                      className="mt-1.5 w-full cursor-pointer rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                    >
                      {DAY_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d} {d === 1 ? "Day" : "Days"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="book-page-guests"
                      className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#3b1c20]"
                    >
                      Estimated Guests
                    </label>
                    <select
                      id="book-page-guests"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="mt-1.5 w-full cursor-pointer rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                    >
                      {GUEST_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live Availability Status Banner */}
                {startDate && (
                  <div
                    className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 font-['Montserrat',sans-serif] text-xs font-medium ${
                      checkingAvail
                        ? "border-[#decba7] bg-[#faf3e5] text-[#7a541d]"
                        : availability?.available
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : availability
                        ? "border-amber-300 bg-amber-50 text-amber-900"
                        : "border-[#decba7] bg-[#faf3e5] text-[#7a541d]"
                    }`}
                  >
                    <span>
                      {checkingAvail
                        ? "⏳ Checking live resort availability..."
                        : availability
                        ? `${availability.available ? "✓" : "⚠"} ${availability.message}`
                        : "Date selected — our team will confirm final availability."}
                    </span>
                  </div>
                )}
              </div>

              {/* STEP 3: On-Site Resort Facilities */}
              <div className="mt-9 border-t border-[#efe4cf] pt-7">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#58111A] font-['Montserrat',sans-serif] text-xs font-bold text-[#f3d89b]">
                      3
                    </span>
                    <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                      Select On-Site Facilities Needed
                    </h2>
                  </div>
                  <span className="font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#8a6530]">
                    {selectedFacilities.length} selected
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {QUOTE_ADDONS.map((addon) => {
                    const active = selectedFacilities.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleFacility(addon.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 font-['Montserrat',sans-serif] text-xs font-medium transition-all duration-200 ${
                          active
                            ? "border-[#58111A] bg-[#58111A] text-[#f7df9d] shadow-sm"
                            : "border-[#e0cea8] bg-[#fdfaf3] text-[#4e3336] hover:border-[#c9a45c]"
                        }`}
                      >
                        <span>{addon.icon}</span>
                        <span>{addon.label}</span>
                        {active && <span className="text-[10px]">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 4: Contact Details */}
              <div className="mt-9 border-t border-[#efe4cf] pt-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#58111A] font-['Montserrat',sans-serif] text-xs font-bold text-[#f3d89b]">
                    4
                  </span>
                  <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                    Your Contact Details
                  </h2>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="book-name"
                      className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#3b1c20]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="book-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rajesh Verma"
                      className="mt-1.5 w-full rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="book-phone"
                      className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#3b1c20]"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="book-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="book-email"
                    className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#3b1c20]"
                  >
                    Email Address * <span className="font-normal text-[#8b7375]">(Confirmation sent here)</span>
                  </label>
                  <input
                    id="book-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                  />
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="book-notes"
                    className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#3b1c20]"
                  >
                    Special Requests or Notes (Optional)
                  </label>
                  <textarea
                    id="book-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share timing preferences, menu choices, floral theme colors, or setup requirements..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-[#dcc9a4] bg-[#fdfaf3] px-4 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:bg-white focus:ring-2 focus:ring-[#d9b25f]/25"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 font-['Montserrat',sans-serif] text-xs font-medium text-red-700">
                  {errorMsg}
                </div>
              )}

              {/* Submit Actions */}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-royal-gold flex-1 cursor-pointer rounded-full px-7 py-4 font-['Montserrat',sans-serif] text-sm font-semibold tracking-wider text-white shadow-[0_12px_28px_rgba(169,123,59,0.38)] disabled:opacity-60"
                >
                  {submitting ? "Submitting Request..." : "Submit Booking Request →"}
                </button>
                <a
                  href={directWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#58111A]/25 bg-white px-6 py-4 text-center font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] transition-colors hover:bg-[#58111A] hover:text-white"
                >
                  Quick WhatsApp ↗
                </a>
              </div>
            </form>

            {/* Right Sticky Live Summary & Concierge Sidebar */}
            <aside className="space-y-5 lg:sticky lg:top-24">
              <div className="relative overflow-hidden rounded-[2rem] border border-[#d9b25f]/45 bg-gradient-to-br from-[#34090f] via-[#4d0d15] to-[#1d0508] text-white shadow-[0_28px_70px_rgba(32,6,10,0.35)]">
                <CornerOrnament pos="tl" />
                <CornerOrnament pos="tr" />
                <CornerOrnament pos="bl" />
                <CornerOrnament pos="br" />

                {/* Occasion Live Preview Photo */}
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <img
                    key={activeOccasion.image}
                    src={activeOccasion.image}
                    alt={activeOccasion.short}
                    className="animate-fade-slide-in h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#34090f] via-[#34090f]/30 to-transparent" />
                  <span className="absolute bottom-3 left-5 font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f3d89b]">
                    Live Booking Summary
                  </span>
                </div>

                <div className="p-6 pt-3">
                  <h3 className="font-['Kaushan_Script',cursive] text-3xl text-white">
                    {activeOccasion.short}
                  </h3>
                  <p className="mt-1 font-['Montserrat',sans-serif] text-xs text-white/70">
                    {activeOccasion.label}
                  </p>

                  <dl className="mt-5 space-y-2.5 border-y border-[#d9b25f]/25 py-4 font-['Montserrat',sans-serif] text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-white/65">Date</dt>
                      <dd className="font-semibold text-[#ffe8b3]">
                        {formatDisplayDate(startDate)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-white/65">Duration</dt>
                      <dd className="font-semibold text-white">
                        {days} {days === 1 ? "Day" : "Days"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-white/65">Estimated Guests</dt>
                      <dd className="font-semibold text-white">{guests}</dd>
                    </div>
                  </dl>

                  {/* Always included resort essentials */}
                  <div className="mt-4">
                    <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f3d89b]">
                      Always Available On-Site
                    </p>
                    <ul className="mt-2.5 grid grid-cols-2 gap-2 font-['Montserrat',sans-serif] text-[11px] text-white/85">
                      <li>◆ Ample Parking</li>
                      <li>◆ 24×7 Generator</li>
                      <li>◆ High-Speed Wi-Fi</li>
                      <li>◆ Fire &amp; Security</li>
                    </ul>
                  </div>

                  {/* Direct Desk Contact */}
                  <div className="mt-6 rounded-2xl border border-white/15 bg-black/25 p-4 font-['Montserrat',sans-serif] text-xs">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f3d89b]">
                      Prefer Talking Directly?
                    </p>
                    <p className="mt-1 font-bold text-white">{BRAND.director}</p>
                    <p className="text-[11px] text-white/65">Managing Director</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={BRAND.phoneHref}
                        className="rounded-full bg-[#d9b25f] px-4 py-1.5 text-[11px] font-bold text-[#240a0e] hover:bg-[#f0d188] transition-colors"
                      >
                        Call {BRAND.phoneDisplay}
                      </a>
                      <a
                        href={BRAND.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-white/30 px-3.5 py-1.5 text-[11px] font-medium text-white hover:border-[#f3d89b] hover:text-[#f3d89b] transition-colors"
                      >
                        Directions ↗
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate?.("home", "#services")}
                className="w-full cursor-pointer rounded-2xl border border-[#decba7] bg-white/90 px-5 py-3.5 font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] shadow-sm transition-colors hover:border-[#c9a45c] hover:bg-white"
              >
                ← Browse All 25 Resort Services
              </button>
            </aside>
          </div>
        )}

        {/* ============ 3-STEP REASSURANCE RIBBON ============ */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Choose Date & Facilities",
              desc: "Select your occasion, check live date availability, and pick everything you need inside our resort.",
            },
            {
              step: "02",
              title: "Instant Reference & Call",
              desc: "Get your unique booking reference ID immediately and speak directly with our management desk.",
            },
            {
              step: "03",
              title: "Visit & Confirm",
              desc: "Tour Kalash Vatika Resort on Hata-Pipraich Road, finalize your menu & decor, and lock your date.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#e2d2b5] bg-white/90 p-6 shadow-sm"
            >
              <span className="font-['Cormorant_SC',serif] text-3xl font-bold text-[#c9a45c]">
                {item.step}
              </span>
              <h3 className="mt-1 font-['Cormorant_SC',serif] text-xl font-bold text-[#58111A]">
                {item.title}
              </h3>
              <p className="mt-1.5 font-['Montserrat',sans-serif] text-xs leading-relaxed text-[#5c4346]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
