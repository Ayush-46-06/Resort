const ADMIN_TOKEN_KEY = "kvr_admin_token";

export function getStoredAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredAdminToken(token) {
  try {
    if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    else sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getStoredAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const resp = await fetch(path, {
    method,
    headers,
    credentials: "same-origin",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await resp.json().catch(() => ({
    ok: false,
    error: "Unexpected server response.",
  }));

  if (!resp.ok || data.ok === false) {
    const error = new Error(data.error || `Request failed (${resp.status})`);
    error.status = resp.status;
    throw error;
  }

  return data;
}

export const api = {
  health: () => request("/api/health"),
  getCatalog: () => request("/api/catalog"),
  getHeroSlides: () => request("/api/hero"),
  getEvents: (category) =>
    request(
      category && category !== "All Events"
        ? `/api/events?category=${encodeURIComponent(category)}`
        : "/api/events"
    ),
  checkAvailability: (startDate, days) =>
    request("/api/availability", { method: "POST", body: { startDate, days } }),
  createBooking: (payload) =>
    request("/api/bookings", { method: "POST", body: payload }),
  createQuote: (payload) =>
    request("/api/quotes", { method: "POST", body: payload }),
  createInquiry: (payload) =>
    request("/api/inquiries", { method: "POST", body: payload }),
  getTestimonials: () => request("/api/testimonials"),
  submitTestimonial: (payload) =>
    request("/api/testimonials", { method: "POST", body: payload }),

  // Admin JWT Auth & Overview
  adminLogin: (email, password) =>
    request("/api/admin/login", { method: "POST", body: { email, password } }),
  adminRegister: (payload) =>
    request("/api/admin/register", { method: "POST", body: payload }),
  adminLogout: () => request("/api/admin/logout", { method: "POST", auth: true }),
  adminOverview: () => request("/api/admin/overview", { auth: true }),

  // Admin Security & Secret Key Management
  adminGetSecurity: () => request("/api/admin/security", { auth: true }),
  adminUpdateSecretKey: (currentPassword, newSecretKey) =>
    request("/api/admin/security", {
      method: "PATCH",
      body: { action: "update-secret", currentPassword, newSecretKey },
      auth: true,
    }),
  adminChangePassword: (currentPassword, newPassword) =>
    request("/api/admin/security", {
      method: "PATCH",
      body: { action: "change-password", currentPassword, newPassword },
      auth: true,
    }),
  adminDeleteAdmin: (id) =>
    request(`/api/admin/security?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),

  // Admin Bookings / Quotes / Inquiries
  adminUpdateRecord: (payload) =>
    request("/api/admin/bookings", { method: "PATCH", body: payload, auth: true }),
  adminDeleteBooking: (id) =>
    request(`/api/admin/bookings?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),

  // Admin Reviews
  adminUpdateReview: (id, status) =>
    request("/api/admin/reviews", { method: "PATCH", body: { id, status }, auth: true }),
  adminDeleteReview: (id) =>
    request(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),

  // Admin Hero Slides CMS
  adminCreateHeroSlide: (payload) =>
    request("/api/admin/hero", { method: "POST", body: payload, auth: true }),
  adminUpdateHeroSlide: (payload) =>
    request("/api/admin/hero", { method: "PATCH", body: payload, auth: true }),
  adminReorderHeroSlides: (orderedIds) =>
    request("/api/admin/hero", {
      method: "POST",
      body: { action: "reorder", orderedIds },
      auth: true,
    }),
  adminDeleteHeroSlide: (id) =>
    request(`/api/admin/hero?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),
  adminPromoteEventToHero: (eventId) =>
    request("/api/admin/hero", {
      method: "POST",
      body: { action: "promote", eventId },
      auth: true,
    }),
  adminRemoveEventFromHero: (eventId) =>
    request("/api/admin/hero", {
      method: "POST",
      body: { action: "demote", eventId },
      auth: true,
    }),

  // Admin Past Events CMS
  adminCreateEvent: (payload) =>
    request("/api/admin/events", { method: "POST", body: payload, auth: true }),
  adminUpdateEvent: (payload) =>
    request("/api/admin/events", { method: "PATCH", body: payload, auth: true }),
  adminDeleteEvent: (id) =>
    request(`/api/admin/events?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),

  // Admin ImageKit Signed Direct Upload Auth
  adminGetImageKitAuth: () =>
    request("/api/admin/imagekit-auth", { auth: true }),

  // Admin Service Themes & Services CMS
  adminGetServices: () => request("/api/admin/services", { auth: true }),
  adminCreateTheme: (payload) =>
    request("/api/admin/services", {
      method: "POST",
      body: { ...payload, resource: "theme" },
      auth: true,
    }),
  adminUpdateTheme: (payload) =>
    request("/api/admin/services", {
      method: "PATCH",
      body: { ...payload, resource: "theme" },
      auth: true,
    }),
  adminDeleteTheme: (id) =>
    request(`/api/admin/services?resource=theme&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),
  adminCreateService: (payload) =>
    request("/api/admin/services", {
      method: "POST",
      body: { ...payload, resource: "service" },
      auth: true,
    }),
  adminUpdateService: (payload) =>
    request("/api/admin/services", {
      method: "PATCH",
      body: { ...payload, resource: "service" },
      auth: true,
    }),
  adminDeleteService: (id) =>
    request(`/api/admin/services?resource=service&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),

  // Admin Spaces Inside Resort CMS
  adminGetSpaces: () => request("/api/admin/spaces", { auth: true }),
  adminCreateSpace: (payload) =>
    request("/api/admin/spaces", { method: "POST", body: payload, auth: true }),
  adminUpdateSpace: (payload) =>
    request("/api/admin/spaces", { method: "PATCH", body: payload, auth: true }),
  adminReorderSpaces: (orderedIds) =>
    request("/api/admin/spaces", {
      method: "POST",
      body: { action: "reorder", orderedIds },
      auth: true,
    }),
  adminDeleteSpace: (id) =>
    request(`/api/admin/spaces?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),

  // Admin Packages CMS
  adminGetPackages: () => request("/api/admin/packages", { auth: true }),
  adminCreatePackage: (payload) =>
    request("/api/admin/packages", { method: "POST", body: payload, auth: true }),
  adminUpdatePackage: (payload) =>
    request("/api/admin/packages", { method: "PATCH", body: payload, auth: true }),
  adminReorderPackages: (orderedIds) =>
    request("/api/admin/packages", {
      method: "POST",
      body: { action: "reorder", orderedIds },
      auth: true,
    }),
  adminDeletePackage: (id) =>
    request(`/api/admin/packages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),

  // Admin Direct Email Composer (via Brevo)
  adminSendEmail: (payload) =>
    request("/api/admin/send-email", { method: "POST", body: payload, auth: true }),
};
