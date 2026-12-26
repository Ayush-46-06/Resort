import { useEffect, useState } from "react";
import { TESTIMONIALS } from "../data/resortData";
import { api } from "../lib/api";
import Reveal from "./Reveal";

function TestimonialCard({ item }) {
  return (
    <article className="mx-3 flex w-[300px] shrink-0 flex-col justify-between rounded-2xl border border-[#d9b25f]/30 bg-white/[0.06] p-6 text-white backdrop-blur-md transition-colors duration-300 hover:border-[#d9b25f]/70 hover:bg-white/[0.1] sm:w-[360px]">
      <div>
        <div className="flex items-center gap-1 text-[#f3d89b]" aria-label={`${item.rating} stars`}>
          {Array.from({ length: item.rating }).map((_, i) => (
            <span key={i} className="text-sm">
              ★
            </span>
          ))}
        </div>

        <p className="mt-4 font-['Montserrat',sans-serif] text-xs leading-relaxed text-white/85 sm:text-sm">
          “{item.quote}”
        </p>
      </div>

      <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9b25f]/50 bg-[#58111A] font-['Cormorant_SC',serif] text-base font-bold text-[#f3d89b]">
          {item.name.charAt(0)}
        </div>
        <div>
          <h3 className="font-['Montserrat',sans-serif] text-xs font-bold text-white">
            {item.name}
          </h3>
          <p className="font-['Montserrat',sans-serif] text-[10.5px] text-[#f3d89b]/90">
            {item.occasion}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function TestimonialsMarquee() {
  const [reviews, setReviews] = useState(TESTIMONIALS);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState("");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    api
      .getTestimonials()
      .then((res) => {
        if (Array.isArray(res.testimonials) && res.testimonials.length > 0) {
          setReviews(res.testimonials);
        }
      })
      .catch(() => {
        // Keep static seed reviews if API is unavailable
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setFeedback("");
    setSubmitting(true);
    try {
      const res = await api.submitTestimonial({ name, occasion, rating, quote });
      setFeedback(res.message);
      setName("");
      setOccasion("");
      setRating(5);
      setQuote("");
    } catch (err) {
      setErrorMsg(err.message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  const doubled = [...reviews, ...reviews];

  return (
    <section
      aria-label="Guest Testimonials"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#1a080b] via-[#2c0a10] to-[#170609] py-20 text-white"
    >
      <div className="mx-auto max-w-4xl px-[4vw] text-center">
        <Reveal>
          <p className="font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#f3d89b]">
            Voices of Celebration &amp; Trust
          </p>
          <h2 className="mt-2 font-['Kaushan_Script',cursive] text-4xl text-white sm:text-5xl">
            Loved by Families &amp; Organizations
          </h2>
          <p className="mx-auto mt-2 max-w-xl font-['Montserrat',sans-serif] text-xs text-white/70 sm:text-sm">
            Real moments from weddings, pool parties, Roka ceremonies, and safety training
            workshops hosted at Kalash Vatika Resort.
          </p>

          <button
            type="button"
            onClick={() => {
              setFeedback("");
              setErrorMsg("");
              setModalOpen(true);
            }}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d9b25f]/45 bg-white/8 px-5 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b] backdrop-blur-sm transition-all hover:border-[#f3d89b] hover:bg-white/15"
          >
            <span>★ Share Your Experience</span>
          </button>
        </Reveal>
      </div>

      {/* Infinite Smooth Marquee (pauses on hover) */}
      <div className="relative mt-10 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#23080d] to-transparent sm:w-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#23080d] to-transparent sm:w-28"
        />

        <div className="animate-marquee py-2">
          {doubled.map((item, idx) => (
            <TestimonialCard key={`${item.name}-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* Submit Review Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Submit a Guest Review"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise relative w-full max-w-md rounded-2xl border border-[#d9b25f]/50 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close review modal"
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#58111A]/20 text-sm text-[#58111A] hover:bg-[#58111A] hover:text-white"
            >
              ✕
            </button>

            <h3 className="font-['Kaushan_Script',cursive] text-3xl text-[#58111A]">
              Share Your Experience
            </h3>
            <p className="mt-1 font-['Montserrat',sans-serif] text-xs text-[#61484b]">
              Your review appears on the website once approved by our team.
            </p>

            {feedback ? (
              <div className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-center">
                <p className="font-['Montserrat',sans-serif] text-sm font-semibold text-emerald-800">
                  ✓ {feedback}
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="mt-4 cursor-pointer rounded-full bg-[#58111A] px-5 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs outline-none focus:border-[#c9a45c]"
                />
                <input
                  type="text"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  placeholder="Occasion (e.g. Royal Wedding, Pool Party)"
                  className="w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs outline-none focus:border-[#c9a45c]"
                />
                <div className="flex items-center gap-2">
                  <span className="font-['Montserrat',sans-serif] text-xs font-semibold text-[#3b1c20]">
                    Rating:
                  </span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`cursor-pointer text-xl transition-transform hover:scale-110 ${
                        star <= rating ? "text-[#d4a13c]" : "text-neutral-300"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Tell others how your event or stay went..."
                  className="w-full resize-none rounded-xl border border-[#decba7] bg-white px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs outline-none focus:border-[#c9a45c]"
                />
                {errorMsg && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 font-['Montserrat',sans-serif] text-xs text-red-700 border border-red-200">
                    {errorMsg}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-royal-gold w-full cursor-pointer rounded-full py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-white disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
