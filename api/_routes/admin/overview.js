import { requireAdmin } from "../../_lib/auth.js";
import { allowMethods, sendJson } from "../../_lib/http.js";
import {
  getStorageInfo,
  listBookings,
  listHeroSlides,
  listInquiries,
  listPackages,
  listPastEvents,
  listQuotes,
  listServices,
  listServiceThemes,
  listSpaces,
  listTestimonials,
} from "../../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    const [
      bookings,
      quotes,
      inquiries,
      testimonials,
      heroSlides,
      pastEvents,
      serviceThemes,
      services,
      spaces,
      packages,
    ] = await Promise.all([
      listBookings(),
      listQuotes(),
      listInquiries(),
      listTestimonials({ approvedOnly: false }),
      listHeroSlides({ activeOnly: false }),
      listPastEvents(),
      listServiceThemes({ activeOnly: false }),
      listServices({ activeOnly: false }),
      listSpaces({ activeOnly: false }),
      listPackages({ activeOnly: false }),
    ]);

    const stats = {
      totalBookings: bookings.length,
      pendingBookings: bookings.filter((b) => b.status === "pending").length,
      confirmedBookings: bookings.filter((b) => b.status === "confirmed").length,
      totalQuotes: quotes.length,
      totalInquiries: inquiries.length,
      pendingReviews: testimonials.filter((r) => r.status === "pending").length,
      approvedReviews: testimonials.filter((r) => r.status === "approved").length,
      activeHeroSlides: heroSlides.filter((s) => s.active).length,
      totalHeroSlides: heroSlides.length,
      totalPastEvents: pastEvents.length,
      eventsInHero: pastEvents.filter((e) => e.inHero).length,
      totalThemes: serviceThemes.length,
      totalServices: services.length,
      majorServicesCount: services.filter((s) => s.groupType === "major").length,
      additionalServicesCount: services.filter((s) => s.groupType === "additional").length,
      totalSpaces: spaces.length,
      totalPackages: packages.length,
    };

    sendJson(res, 200, {
      ok: true,
      storage: getStorageInfo(),
      stats,
      bookings,
      quotes,
      inquiries,
      testimonials,
      heroSlides,
      pastEvents,
      serviceThemes,
      services,
      spaces,
      packages,
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    sendJson(res, 500, { ok: false, error: "Could not load admin dashboard data." });
  }
}
