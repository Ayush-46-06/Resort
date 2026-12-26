import crypto from "node:crypto";
import { requireAdmin } from "../../_lib/auth.js";
import {
  allowMethods,
  cleanText,
  getQuery,
  readJsonBody,
  sendJson,
} from "../../_lib/http.js";
import {
  createHeroSlide,
  deleteHeroSlide,
  listHeroSlides,
  promoteEventToHero,
  removeEventFromHero,
  reorderHeroSlides,
  updateHeroSlide,
} from "../../_lib/store.js";

function sanitizeUrl(value, fallback = "/images/hero/royal-weddings.jpg") {
  const raw = String(value || "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("/") || raw.startsWith("https://") || raw.startsWith("http://") || raw.startsWith("#")) {
    return raw.slice(0, 500);
  }
  return fallback;
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET", "POST", "PATCH", "DELETE"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === "GET") {
      const slides = await listHeroSlides({ activeOnly: false });
      sendJson(res, 200, { ok: true, slides });
      return;
    }

    if (req.method === "DELETE") {
      const { id, eventId } = getQuery(req);
      const body = await readJsonBody(req);
      const targetEventId = cleanText(eventId || body?.eventId || "", 80);
      if (targetEventId) {
        await removeEventFromHero(targetEventId);
        sendJson(res, 200, { ok: true, removedEventId: targetEventId });
        return;
      }
      const targetId = cleanText(id || body?.id || "", 80);
      if (!targetId) {
        sendJson(res, 400, { ok: false, error: "Missing hero slide id." });
        return;
      }
      const deleted = await deleteHeroSlide(targetId);
      if (!deleted) {
        sendJson(res, 404, { ok: false, error: "Hero slide not found." });
        return;
      }
      sendJson(res, 200, { ok: true, deletedId: targetId });
      return;
    }

    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { ok: false, error: "Invalid JSON payload" });
      return;
    }

    if (req.method === "POST") {
      // Action 1: Promote a Past Event straight to Hero!
      if (body.action === "promote" && body.eventId) {
        const promoted = await promoteEventToHero(cleanText(body.eventId, 80));
        if (!promoted) {
          sendJson(res, 404, { ok: false, error: "Past event not found." });
          return;
        }
        sendJson(res, 201, {
          ok: true,
          slide: promoted,
          message: "Past event is now featured in the Hero section!",
        });
        return;
      }

      // Action 2: Remove a Past Event from Hero
      if (body.action === "demote" && body.eventId) {
        await removeEventFromHero(cleanText(body.eventId, 80));
        sendJson(res, 200, { ok: true, message: "Removed from Hero section." });
        return;
      }

      // Action 3: Reorder slides
      if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
        const slides = await reorderHeroSlides(
          body.orderedIds.map((x) => cleanText(String(x), 80)).filter(Boolean)
        );
        sendJson(res, 200, { ok: true, slides });
        return;
      }

      // Action 4: Create a custom Hero slide
      const headline = cleanText(body.headline, 120);
      const title = cleanText(body.title, 60) || headline.slice(0, 32);
      const image = sanitizeUrl(body.image, "");

      if (!headline || !image) {
        sendJson(res, 400, { ok: false, error: "Headline and image URL are required." });
        return;
      }

      const existing = await listHeroSlides({ activeOnly: false });
      const now = new Date().toISOString();
      const slide = {
        id: `hero-${crypto.randomUUID().slice(0, 8)}`,
        badgeLabel: cleanText(body.badgeLabel, 30) || "Featured",
        badgeText: cleanText(body.badgeText, 80) || "Kalash Vatika Resort",
        headline,
        description: cleanText(body.description, 320),
        ctaLabel: cleanText(body.ctaLabel, 40) || "Explore Services",
        ctaHref: sanitizeUrl(body.ctaHref, "#services"),
        title,
        subtitle: cleanText(body.subtitle, 60),
        image,
        sortOrder: existing.length + 1,
        active: body.active !== false,
        sourceEventId: null,
        createdAt: now,
        updatedAt: now,
      };

      const saved = await createHeroSlide(slide);
      sendJson(res, 201, { ok: true, slide: saved });
      return;
    }

    // PATCH — update slide fields / toggle active
    const id = cleanText(body.id, 80);
    if (!id) {
      sendJson(res, 400, { ok: false, error: "Missing hero slide id." });
      return;
    }

    const patch = {};
    if (body.badgeLabel !== undefined) patch.badgeLabel = cleanText(body.badgeLabel, 30);
    if (body.badgeText !== undefined) patch.badgeText = cleanText(body.badgeText, 80);
    if (body.headline !== undefined) patch.headline = cleanText(body.headline, 120);
    if (body.description !== undefined) patch.description = cleanText(body.description, 320);
    if (body.ctaLabel !== undefined) patch.ctaLabel = cleanText(body.ctaLabel, 40);
    if (body.ctaHref !== undefined) patch.ctaHref = sanitizeUrl(body.ctaHref, "#services");
    if (body.title !== undefined) patch.title = cleanText(body.title, 60);
    if (body.subtitle !== undefined) patch.subtitle = cleanText(body.subtitle, 60);
    if (body.image !== undefined) patch.image = sanitizeUrl(body.image, "");
    if (body.sortOrder !== undefined) patch.sortOrder = Number(body.sortOrder);
    if (body.active !== undefined) patch.active = Boolean(body.active);

    const updated = await updateHeroSlide(id, patch);
    if (!updated) {
      sendJson(res, 404, { ok: false, error: "Hero slide not found." });
      return;
    }
    sendJson(res, 200, { ok: true, slide: updated });
  } catch (err) {
    console.error("Admin hero error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to manage hero slides." });
  }
}
