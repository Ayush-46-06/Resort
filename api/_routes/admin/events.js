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
  createPastEvent,
  deletePastEvent,
  listPastEvents,
  promoteEventToHero,
  removeEventFromHero,
  updatePastEvent,
} from "../../_lib/store.js";

function sanitizeImage(value, fallback = "/images/hero/royal-weddings.jpg") {
  const raw = String(value || "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("/") || raw.startsWith("https://") || raw.startsWith("http://")) {
    return raw.slice(0, 500);
  }
  return fallback;
}

function normalizeHighlights(value) {
  if (Array.isArray(value)) {
    return value.map((v) => cleanText(String(v), 40)).filter(Boolean).slice(0, 6);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((v) => cleanText(v, 40))
      .filter(Boolean)
      .slice(0, 6);
  }
  return [];
}

function normalizeSnapshots(value, coverImage) {
  if (Array.isArray(value) && value.length > 0) {
    return value
      .slice(0, 4)
      .map((s) => ({
        image: sanitizeImage(s?.image, coverImage),
        caption: cleanText(s?.caption || "Event Moment", 40) || "Event Moment",
      }))
      .filter((s) => s.image);
  }
  return [
    { image: coverImage, caption: "Highlight Moment" },
    { image: "/images/hero/royal-courtyard.jpg", caption: "Evening Celebration" },
  ];
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET", "POST", "PATCH", "DELETE"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === "GET") {
      const events = await listPastEvents();
      sendJson(res, 200, { ok: true, events });
      return;
    }

    if (req.method === "DELETE") {
      const { id } = getQuery(req);
      const body = await readJsonBody(req);
      const targetId = cleanText(id || body?.id || "", 80);
      if (!targetId) {
        sendJson(res, 400, { ok: false, error: "Missing event id." });
        return;
      }
      const deleted = await deletePastEvent(targetId);
      if (!deleted) {
        sendJson(res, 404, { ok: false, error: "Past event not found." });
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
      const title = cleanText(body.title, 100);
      const coverImage = sanitizeImage(body.coverImage, "");

      if (!title || !coverImage) {
        sendJson(res, 400, { ok: false, error: "Event title and cover image URL are required." });
        return;
      }

      const now = new Date().toISOString();
      const record = {
        id: `ev-${crypto.randomUUID().slice(0, 8)}`,
        title,
        category: cleanText(body.category, 50) || "Royal Weddings",
        date: cleanText(body.date, 40) || "2026",
        venue: cleanText(body.venue, 80) || "Kalash Vatika Resort",
        guests: cleanText(body.guests, 40) || "250+ Guests",
        story: cleanText(body.story, 500),
        highlights: normalizeHighlights(body.highlights),
        coverImage,
        snapshots: normalizeSnapshots(body.snapshots, coverImage),
        createdAt: now,
        updatedAt: now,
      };

      const saved = await createPastEvent(record);
      if (body.sendToHero) {
        await promoteEventToHero(saved.id);
      }

      sendJson(res, 201, {
        ok: true,
        event: { ...saved, inHero: Boolean(body.sendToHero) },
        message: body.sendToHero
          ? "Event added and promoted to the Hero section!"
          : "Past event added successfully.",
      });
      return;
    }

    // PATCH — edit event fields and optionally promote/demote Hero
    const id = cleanText(body.id, 80);
    if (!id) {
      sendJson(res, 400, { ok: false, error: "Missing event id." });
      return;
    }

    const patch = {};
    if (body.title !== undefined) patch.title = cleanText(body.title, 100);
    if (body.category !== undefined) patch.category = cleanText(body.category, 50);
    if (body.date !== undefined) patch.date = cleanText(body.date, 40);
    if (body.venue !== undefined) patch.venue = cleanText(body.venue, 80);
    if (body.guests !== undefined) patch.guests = cleanText(body.guests, 40);
    if (body.story !== undefined) patch.story = cleanText(body.story, 500);
    if (body.highlights !== undefined) patch.highlights = normalizeHighlights(body.highlights);
    if (body.coverImage !== undefined) patch.coverImage = sanitizeImage(body.coverImage);
    if (body.snapshots !== undefined) {
      patch.snapshots = normalizeSnapshots(
        body.snapshots,
        patch.coverImage || "/images/hero/royal-weddings.jpg"
      );
    }

    const updated = await updatePastEvent(id, patch);
    if (!updated) {
      sendJson(res, 404, { ok: false, error: "Past event not found." });
      return;
    }

    if (body.sendToHero === true) {
      await promoteEventToHero(id);
    } else if (body.sendToHero === false) {
      await removeEventFromHero(id);
    }

    const refreshed = (await listPastEvents()).find((e) => e.id === id) || updated;
    sendJson(res, 200, { ok: true, event: refreshed });
  } catch (err) {
    console.error("Admin events error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to manage past events." });
  }
}
