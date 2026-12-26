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
  createService,
  createServiceTheme,
  deleteService,
  deleteServiceTheme,
  listServices,
  listServiceThemes,
  updateService,
  updateServiceTheme,
} from "../../_lib/store.js";

function slugify(str) {
  return (
    String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48) || `item-${crypto.randomBytes(3).toString("hex")}`
  );
}

function sanitizeImage(value, fallback = "/images/hero/royal-weddings.jpg") {
  const raw = String(value || "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("/") || raw.startsWith("https://") || raw.startsWith("http://")) {
    return raw.slice(0, 500);
  }
  return fallback;
}

function parseList(val) {
  if (Array.isArray(val)) {
    return val.map((v) => cleanText(String(v), 50)).filter(Boolean).slice(0, 8);
  }
  if (typeof val === "string") {
    return val
      .split(",")
      .map((v) => cleanText(v, 50))
      .filter(Boolean)
      .slice(0, 8);
  }
  return [];
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET", "POST", "PATCH", "DELETE"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === "GET") {
      const [themes, services] = await Promise.all([
        listServiceThemes({ activeOnly: false }),
        listServices({ activeOnly: false }),
      ]);
      sendJson(res, 200, { ok: true, themes, services });
      return;
    }

    if (req.method === "DELETE") {
      const { id, resource = "service" } = getQuery(req);
      const body = await readJsonBody(req);
      const targetId = cleanText(id || body?.id || "", 80);
      const resType = cleanText(resource || body?.resource || "service", 20);

      if (!targetId) {
        sendJson(res, 400, { ok: false, error: "Missing id." });
        return;
      }

      const deleted =
        resType === "theme"
          ? await deleteServiceTheme(targetId)
          : await deleteService(targetId);

      if (!deleted) {
        sendJson(res, 404, { ok: false, error: `${resType} not found.` });
        return;
      }
      sendJson(res, 200, { ok: true, deletedId: targetId, resource: resType });
      return;
    }

    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { ok: false, error: "Invalid JSON payload." });
      return;
    }

    const resource = cleanText(body.resource || "service", 20);
    const now = new Date().toISOString();

    // ---------- THEME (Category) ----------
    if (resource === "theme") {
      if (req.method === "POST") {
        const title = cleanText(body.title, 60);
        if (!title) {
          sendJson(res, 400, { ok: false, error: "Theme title is required." });
          return;
        }
        const existing = await listServiceThemes({ activeOnly: false });
        let id = slugify(title);
        if (existing.some((t) => t.id === id)) {
          id = `${id}-${crypto.randomBytes(2).toString("hex")}`;
        }
        const theme = {
          id,
          title: title.toUpperCase(),
          tagline: cleanText(body.tagline, 180),
          image: sanitizeImage(body.image),
          iconKey: cleanText(body.iconKey, 30) || "weddings",
          sortOrder: existing.length + 1,
          active: body.active !== false,
          createdAt: now,
          updatedAt: now,
        };
        const saved = await createServiceTheme(theme);
        sendJson(res, 201, { ok: true, theme: saved });
        return;
      }

      const id = cleanText(body.id, 80);
      if (!id) {
        sendJson(res, 400, { ok: false, error: "Missing theme id." });
        return;
      }
      const patch = {};
      if (body.title !== undefined) patch.title = cleanText(body.title, 60).toUpperCase();
      if (body.tagline !== undefined) patch.tagline = cleanText(body.tagline, 180);
      if (body.image !== undefined) patch.image = sanitizeImage(body.image);
      if (body.iconKey !== undefined) patch.iconKey = cleanText(body.iconKey, 30);
      if (body.sortOrder !== undefined) patch.sortOrder = Number(body.sortOrder);
      if (body.active !== undefined) patch.active = Boolean(body.active);

      const updated = await updateServiceTheme(id, patch);
      if (!updated) {
        sendJson(res, 404, { ok: false, error: "Theme not found." });
        return;
      }
      sendJson(res, 200, { ok: true, theme: updated });
      return;
    }

    // ---------- SERVICE (Major or Additional) ----------
    if (req.method === "POST") {
      const title = cleanText(body.title, 120);
      const themeId = cleanText(body.themeId || body.categoryId, 80);
      if (!title || !themeId) {
        sendJson(res, 400, {
          ok: false,
          error: "Service title and theme category are required.",
        });
        return;
      }

      const groupType = body.groupType === "additional" ? "additional" : "major";
      const existing = await listServices({ activeOnly: false, themeId });
      const highlights = parseList(body.highlights);

      const service = {
        id: `svc-${slugify(title).slice(0, 24)}-${crypto.randomBytes(2).toString("hex")}`,
        themeId,
        categoryId: themeId,
        groupType,
        icon: cleanText(body.icon, 8) || (groupType === "additional" ? "🎓" : "✨"),
        code: String(existing.length + 1).padStart(2, "0"),
        title,
        detail: cleanText(body.detail, 420),
        highlights,
        features: highlights,
        capacity: cleanText(body.capacity, 60) || (groupType === "additional" ? "Additional" : "Available On-Site"),
        category: cleanText(body.category, 50) || (groupType === "additional" ? "Training" : themeId),
        image: sanitizeImage(body.image),
        sortOrder: existing.length + 1,
        active: body.active !== false,
        createdAt: now,
        updatedAt: now,
      };

      const saved = await createService(service);
      sendJson(res, 201, { ok: true, service: saved });
      return;
    }

    const id = cleanText(body.id, 80);
    if (!id) {
      sendJson(res, 400, { ok: false, error: "Missing service id." });
      return;
    }

    const patch = {};
    if (body.themeId !== undefined) {
      patch.themeId = cleanText(body.themeId, 80);
      patch.categoryId = patch.themeId;
    }
    if (body.groupType !== undefined) {
      patch.groupType = body.groupType === "additional" ? "additional" : "major";
    }
    if (body.icon !== undefined) patch.icon = cleanText(body.icon, 8);
    if (body.title !== undefined) patch.title = cleanText(body.title, 120);
    if (body.detail !== undefined) patch.detail = cleanText(body.detail, 420);
    if (body.highlights !== undefined) {
      const list = parseList(body.highlights);
      patch.highlights = list;
      patch.features = list;
    }
    if (body.capacity !== undefined) patch.capacity = cleanText(body.capacity, 60);
    if (body.category !== undefined) patch.category = cleanText(body.category, 50);
    if (body.image !== undefined) patch.image = sanitizeImage(body.image);
    if (body.sortOrder !== undefined) patch.sortOrder = Number(body.sortOrder);
    if (body.active !== undefined) patch.active = Boolean(body.active);

    const updated = await updateService(id, patch);
    if (!updated) {
      sendJson(res, 404, { ok: false, error: "Service not found." });
      return;
    }
    sendJson(res, 200, { ok: true, service: updated });
  } catch (err) {
    console.error("Admin services error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to manage services." });
  }
}
