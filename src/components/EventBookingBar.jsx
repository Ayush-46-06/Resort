import { useEffect, useRef, useState } from "react";
import { BRAND, makeWhatsAppLink } from "../data/resortData";
import { api } from "../lib/api";

const EVENT_TYPES = [
  "Wedding Ceremonies & Events",
  "Reception / Farewell Ceremony",
  "Bride Viewing (Roka) & Engagement",
  "Birthday / Anniversary Party",
  "Family Party & Get-Together",
  "Swimming Pool Party",
  "Meeting / Conference / VVIP Hall",
  "Educational / Academic Program",
  "Library & Study Centre",
  "Fire & Industrial Safety Training",
  "Skill Development / Workshop",
];

const DAY_OPTIONS = [1, 2, 3, 4, 5, 7];

const GUEST_RANGES = [
  "30 – 100 Guests",
  "100 – 250 Guests",
  "250 – 500 Guests",
  "500 – 800 Guests",
  "800+ Guests",
];

function formatDisplayDate(isoDate) {
  if (!isoDate) return "Add date";
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
  return dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function EventBookingBar() {
  const [eventType, setEventType] = useState("Wedding Ceremonies & Events");
  const [startDate, setStartDate] = useState("");
  const [days, setDays] = useState(2);
  const [guests, setGuests] = useState("250 – 500 Guests");
  const [modalOpen, setModalOpen] = useState(false);

  // Availability check state
  const [availability, setAvailability] = useState(null);

  // Contact form inside modal
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestNotes, setGuestNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedRecord, setSavedRecord] = useState(null);

  const [todayIso] = useState(() => new Date().toISOString().split("T")[0]);
  const dateInputRef = useRef(null);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  // Live availability check when a date is chosen
  useEffect(() => {
    if (!startDate) return undefined;
    let active = true;
    api
      .checkAvailability(startDate, days)
      .then((res) => {
        if (active) setAvailability(res);
      })
      .catch(() => {
        if (active) setAvailability(null);
      });
    return () => {
      active = false;
    };
  }, [startDate, days]);

  const handleOpenModal = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSavedRecord(null);
    setModalOpen(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await api.createBooking({
        name: guestName,
        phone: guestPhone,
        email: guestEmail,
        eventType,
        startDate,
        days,
        guests,
        notes: guestNotes,
      });
      setSavedRecord(res);
      setGuestNotes("");
    } catch (err) {
      setErrorMsg(err.message || "Could not save your booking inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  const fallbackWhatsappUrl = makeWhatsAppLink(
    `Hello ${BRAND.name}! I would like to book the resort for:\n• Occasion / Purpose: ${eventType}\n• Start Date: ${
      startDate ? formatDisplayDate(startDate) : "Flexible Dates"
    }\n• Duration: ${days} ${days === 1 ? "Day" : "Days"}\n• No. of Guests: ${guests}`
  );

  return (
    <>
      <div id="book" className="relative z-30 mx-auto -mt-12 -mb-12 w-full max-w-6xl scroll-mt-24 px-[4vw]">
        <form
          onSubmit={handleOpenModal}
          aria-label="Event booking inquiry"
          className="grid grid-cols-1 items-stretch divide-y divide-[#ece4d5] rounded-2xl border border-[#e3d2b0] bg-white/98 p-2 shadow-[0_26px_65px_rgba(20,8,10,0.22)] backdrop-blur-md md:grid-cols-[1.25fr_1fr_0.82fr_1.05fr_auto] md:items-center md:divide-x md:divide-y-0 md:p-2.5"
        >
          {/* 1. Event Type */}
          <label className="group flex cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 transition-colors hover:bg-[#faf6ee]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#faf3e4] text-[#9b7031] transition-transform duration-300 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
              >
                <path d="M12 2 14.8 8.2 21 9l-4.6 4.4 1.2 6.6L12 16.8 6.4 20l1.2-6.6L3 9l6.2-.8L12 2Z" />
              </svg>
            </span>

            <div className="min-w-0 flex-1">
              <span className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#1f1214]">
                Book Resort For
              </span>
              <div className="relative mt-0.5 flex items-center">
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full cursor-pointer appearance-none bg-transparent pr-5 font-['Montserrat',sans-serif] text-xs font-medium text-[#6f5a5d] outline-none"
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-[#8a6f72]"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </label>

          {/* 2. Start Date */}
          <div
            onClick={() => {
              const el = dateInputRef.current;
              if (!el) return;
              if (typeof el.showPicker === "function") el.showPicker();
              else el.focus();
            }}
            className="group relative flex cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 transition-colors hover:bg-[#faf6ee]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#faf3e4] text-[#9b7031] transition-transform duration-300 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </span>

            <div className="min-w-0 flex-1">
              <label
                htmlFor="hero-event-start-date"
                className="block cursor-pointer font-['Montserrat',sans-serif] text-xs font-semibold text-[#1f1214]"
              >
                Start Date
              </label>
              <p className="mt-0.5 truncate font-['Montserrat',sans-serif] text-xs font-medium text-[#6f5a5d]">
                {formatDisplayDate(startDate)}
              </p>
              <input
                ref={dateInputRef}
                id="hero-event-start-date"
                type="date"
                min={todayIso}
                value={startDate}
                onChange={(e) => {
                  const next = e.target.value;
                  setStartDate(next);
                  if (!next) setAvailability(null);
                }}
                aria-label="Start Date"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
          </div>

          {/* 3. No. of Days */}
          <label className="group flex cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 transition-colors hover:bg-[#faf6ee]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#faf3e4] text-[#9b7031] transition-transform duration-300 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>

            <div className="min-w-0 flex-1">
              <span className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#1f1214]">
                No. of Days
              </span>
              <div className="relative mt-0.5 flex items-center">
                <select
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="w-full cursor-pointer appearance-none bg-transparent pr-5 font-['Montserrat',sans-serif] text-xs font-medium text-[#6f5a5d] outline-none"
                >
                  {DAY_OPTIONS.map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? "Day" : "Days"}
                    </option>
                  ))}
                </select>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-[#8a6f72]"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </label>

          {/* 4. No. of Guests */}
          <label className="group flex cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 transition-colors hover:bg-[#faf6ee]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#faf3e4] text-[#9b7031] transition-transform duration-300 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>

            <div className="min-w-0 flex-1">
              <span className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#1f1214]">
                No. of Guests
              </span>
              <div className="relative mt-0.5 flex items-center">
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full cursor-pointer appearance-none bg-transparent pr-5 font-['Montserrat',sans-serif] text-xs font-medium text-[#6f5a5d] outline-none"
                >
                  {GUEST_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-[#8a6f72]"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </label>

          {/* 5. Book Now Button */}
          <div className="p-1.5 md:pl-3">
            <button
              type="submit"
              className="btn-royal-gold w-full cursor-pointer rounded-xl px-7 py-3.5 font-['Montserrat',sans-serif] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(169,123,59,0.35)] md:w-auto"
            >
              Book Now
            </button>
          </div>
        </form>
      </div>

      {/* Booking Modal — Saves to Backend API */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resort Booking Inquiry"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#d9b25f]/50 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close booking modal"
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#58111A]/20 text-sm text-[#58111A] transition-colors hover:bg-[#58111A] hover:text-white"
            >
              ✕
            </button>

            {savedRecord ? (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#2e8b57] to-[#1f6b41] text-white shadow-md">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-6 w-6">
                    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>

                <p className="mt-3 font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#2e7a4e]">
                  Booking Received • Within 24 Hours
                </p>
                <h3 className="mt-1 font-['Kaushan_Script',cursive] text-3xl text-[#58111A]">
                  Thank You for Booking!
                </h3>
                <p className="mt-1.5 font-['Montserrat',sans-serif] text-xs leading-relaxed text-[#5f4749]">
                  Thank you for booking, <strong>{savedRecord.booking.name}</strong>! We have
                  received your details and our team will contact you <strong>within 24 hours</strong>.
                  {savedRecord.booking.email && (
                    <>
                      {" "}
                      A confirmation email has been sent to{" "}
                      <strong className="text-[#58111A]">{savedRecord.booking.email}</strong>.
                    </>
                  )}
                </p>

                <div className="mt-4 rounded-xl border border-[#c9a45c]/50 bg-white p-4 text-center">
                  <span className="block font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6530]">
                    Booking Reference ID
                  </span>
                  <span className="mt-1 block font-['Cormorant_SC',serif] text-2xl font-bold tracking-widest text-[#58111A]">
                    {savedRecord.booking.reference}
                  </span>
                </div>

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <a
                    href={savedRecord.whatsappUrl || fallbackWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-royal-gold flex-1 rounded-xl px-4 py-3 text-center font-['Montserrat',sans-serif] text-xs font-semibold text-white"
                  >
                    Share on WhatsApp ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="cursor-pointer rounded-xl border border-[#58111A]/25 bg-white px-4 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
                  >
                    Done
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a6530]">
                  Kalash Vatika Resort Booking
                </p>
                <h3 className="mt-1 font-['Kaushan_Script',cursive] text-3xl text-[#58111A]">
                  Confirm Your Inquiry
                </h3>

                {/* Live Availability Banner */}
                {availability && (
                  <div
                    className={`mt-3 rounded-xl border px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs font-medium ${
                      availability.available
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-amber-300 bg-amber-50 text-amber-900"
                    }`}
                  >
                    {availability.available ? "✓ " : "⚠ "}
                    {availability.message}
                  </div>
                )}

                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#e6dac3] bg-white p-3.5 font-['Montserrat',sans-serif] text-xs">
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[#8a6530]">
                      Occasion
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#1f1214]">{eventType}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[#8a6530]">
                      Start Date
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#1f1214]">
                      {startDate ? formatDisplayDate(startDate) : "Flexible"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[#8a6530]">
                      Duration
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#1f1214]">
                      {days} {days === 1 ? "Day" : "Days"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[#8a6530]">
                      Guests
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#1f1214]">{guests}</dd>
                  </div>
                </dl>

                <form onSubmit={handleConfirmBooking} className="mt-4 space-y-3">
                  <div>
                    <label className="block font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#3b1c20]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Rajesh Verma"
                      className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:ring-2 focus:ring-[#d9b25f]/25"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#3b1c20]">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:ring-2 focus:ring-[#d9b25f]/25"
                      />
                    </div>
                    <div>
                      <label className="block font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#3b1c20]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:ring-2 focus:ring-[#d9b25f]/25"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#3b1c20]">
                      Additional Notes (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={guestNotes}
                      onChange={(e) => setGuestNotes(e.target.value)}
                      placeholder="Need beauty parlour, pool party, AC hall, catering..."
                      className="mt-1 w-full resize-none rounded-xl border border-[#decba7] bg-white px-3.5 py-2 font-['Montserrat',sans-serif] text-xs text-[#2c1518] outline-none focus:border-[#c9a45c] focus:ring-2 focus:ring-[#d9b25f]/25"
                    />
                  </div>

                  {errorMsg && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 font-['Montserrat',sans-serif] text-xs font-medium text-red-700 border border-red-200">
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-royal-gold flex-1 cursor-pointer rounded-xl px-4 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-white disabled:opacity-60"
                    >
                      {submitting ? "Saving..." : "Submit Booking Request"}
                    </button>
                    <a
                      href={fallbackWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-[#58111A]/25 bg-white px-4 py-3 text-center font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
                    >
                      WhatsApp
                    </a>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
