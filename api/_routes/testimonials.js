import crypto from "node:crypto";
import {
  allowMethods,
  checkRateLimit,
  cleanText,
  readJsonBody,
  sendJson,
} from "../_lib/http.js";
import { createTestimonial, listTestimonials } from "../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET", "POST"])) return;

  if (req.method === "GET") {
    try {
      const reviews = await listTestimonials({ approvedOnly: true });
      sendJson(res, 200, { ok: true, testimonials: reviews });
    } catch (err) {
      console.error("List testimonials error:", err);
      sendJson(res, 500, { ok: false, error: "Failed to load testimonials." });
    }
    return;
  }

  const limit = checkRateLimit(req, { keyPrefix: "reviews", limit: 8, windowMs: 60_000 });
  if (!limit.allowed) {
    sendJson(res, 429, {
      ok: false,
      error: `Too many requests. Please try again in ${limit.retryAfterSec}s.`,
    });
    return;
  }

  const body = await readJsonBody(req);
  if (!body) {
    sendJson(res, 400, { ok: false, error: "Invalid JSON payload" });
    return;
  }

  const name = cleanText(body.name, 80);
  const occasion = cleanText(body.occasion, 80) || "Resort Guest";
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  const quote = cleanText(body.quote, 420);

  if (name.length < 2) {
    sendJson(res, 400, { ok: false, error: "Please enter your name." });
    return;
  }
  if (quote.length < 15) {
    sendJson(res, 400, { ok: false, error: "Please share at least a short review (15+ chars)." });
    return;
  }

  const record = {
    id: crypto.randomUUID(),
    name,
    occasion,
    rating,
    quote,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  try {
    const saved = await createTestimonial(record);
    sendJson(res, 201, {
      ok: true,
      testimonial: saved,
      message: "Thank you! Your review has been submitted for approval.",
    });
  } catch (err) {
    console.error("Create testimonial error:", err);
    sendJson(res, 500, { ok: false, error: "Could not submit review right now." });
  }
}
