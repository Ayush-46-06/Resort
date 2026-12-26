import { getQuery, sendJson } from "./_lib/http.js";
import availability from "./_routes/availability.js";
import bookings from "./_routes/bookings.js";
import catalog from "./_routes/catalog.js";
import events from "./_routes/events.js";
import health from "./_routes/health.js";
import hero from "./_routes/hero.js";
import inquiries from "./_routes/inquiries.js";
import quotes from "./_routes/quotes.js";
import testimonials from "./_routes/testimonials.js";

const ROUTES = {
  availability,
  bookings,
  catalog,
  events,
  health,
  hero,
  inquiries,
  quotes,
  testimonials,
};

function resolveRoute(req) {
  const query = getQuery(req);
  const rawRoute = Array.isArray(query.__route)
    ? query.__route.join("/")
    : query.__route;
  if (typeof rawRoute === "string" && rawRoute.trim()) {
    return rawRoute.trim().replace(/^\/+|\/+$/g, "");
  }
  const cleanPath = String(req.url || "").split("?")[0];
  return cleanPath.replace(/^\/api\/?/, "").replace(/\/+$/, "");
}

export default async function handler(req, res) {
  const route = resolveRoute(req);
  const fn = ROUTES[route];

  if (!fn) {
    sendJson(res, 404, {
      ok: false,
      error: `API route /api/${route || "(root)"} not found`,
    });
    return;
  }

  try {
    await fn(req, res);
  } catch (err) {
    console.error("[api/index]", route, err);
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: "Internal server error" });
    }
  }
}
