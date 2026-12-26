import { getQuery, sendJson } from "./_lib/http.js";
import bookings from "./_routes/admin/bookings.js";
import events from "./_routes/admin/events.js";
import hero from "./_routes/admin/hero.js";
import imagekitAuth from "./_routes/admin/imagekit-auth.js";
import login from "./_routes/admin/login.js";
import logout from "./_routes/admin/logout.js";
import overview from "./_routes/admin/overview.js";
import packages from "./_routes/admin/packages.js";
import register from "./_routes/admin/register.js";
import reviews from "./_routes/admin/reviews.js";
import security from "./_routes/admin/security.js";
import sendEmail from "./_routes/admin/send-email.js";
import services from "./_routes/admin/services.js";
import spaces from "./_routes/admin/spaces.js";

const ROUTES = {
  bookings,
  events,
  hero,
  "imagekit-auth": imagekitAuth,
  login,
  logout,
  overview,
  packages,
  register,
  reviews,
  security,
  "send-email": sendEmail,
  services,
  spaces,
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
  return cleanPath.replace(/^\/api\/admin\/?/, "").replace(/\/+$/, "");
}

export default async function handler(req, res) {
  const route = resolveRoute(req);
  const fn = ROUTES[route];

  if (!fn) {
    sendJson(res, 404, {
      ok: false,
      error: `Admin API route /api/admin/${route || "(root)"} not found`,
    });
    return;
  }

  try {
    await fn(req, res);
  } catch (err) {
    console.error("[api/admin]", route, err);
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: "Internal server error" });
    }
  }
}
