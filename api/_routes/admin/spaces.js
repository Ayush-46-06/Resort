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
  createSpace,
  deleteSpace,
  listSpaces,
  reorderSpaces,
  updateSpace,
} from "../../_lib/store.js";

function slugify(str) {
  return (
    String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48) || `space-${crypto.randomBytes(2).toString("hex")}`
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

function normalizeStats(val) {
  if (!Array.isArray(val)) return [];
  return val
    .slice(0, 3)
    .map((st) => ({
      label: cleanText(st?.label, 24) || "Info",
      value: cleanText(st?.value, 32) || "Available",
    }))
    .filter((st) => st.label && st.value);
}

function normalizePerks(val) {
  if (Array.isArray(val)) {
    return val.map((p) => cleanText(String(p), 80)).filter(Boolean).slice(0, 8);
  }
  if (typeof val === "string") {
    return val
      .split(",")
      .map((p) => cleanText(p, 80))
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
      const spaces = await listSpaces({ activeOnly: false });
      sendJson(res, 200, { ok: true, spaces });
      return;
    }

    if (req.method === "DELETE") {
      const { id } = getQuery(req);
      const body = await readJsonBody(req);
      const targetId = cleanText(id || body?.id || "", 80);
      if (!targetId) {
        sendJson(res, 400, { ok: false, error: "Missing space id." });
        return;
      }
      const deleted = await deleteSpace(targetId);
      if (!deleted) {
        sendJson(res, 404, { ok: false, error: "Space not found." });
        return;
      }
      sendJson(res, 200, { ok: true, deletedId: targetId });
      return;
    }

    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { ok: false, error: "Invalid JSON payload." });
      return;
    }

    if (req.method === "POST") {
      if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
        const spaces = await reorderSpaces(
          body.orderedIds.map((x) => cleanText(String(x), 80)).filter(Boolean)
        );
        sendJson(res, 200, { ok: true, spaces });
        return;
      }

      const label = cleanText(body.label, 40);
      const title = cleanText(body.title, 100);
      if (!label || !title) {
        sendJson(res, 400, { ok: false, error: "Pill label and title are required." });
        return;
      }

      const existing = await listSpaces({ activeOnly: false });
      let id = slugify(label);
      if (existing.some((s) => s.id === id)) {
        id = `${id}-${crypto.randomBytes(2).toString("hex")}`;
      }
      const now = new Date().toISOString();
      const space = {
        id,
        anchor: id,
        label,
        eyebrow: cleanText(body.eyebrow, 60) || "Inside Kalash Vatika Resort",
        title,
        description: cleanText(body.description, 480),
        image: sanitizeImage(body.image),
        stats: normalizeStats(body.stats),
        perks: normalizePerks(body.perks),
        ctaLabel: cleanText(body.ctaLabel, 40) || "Book This Space",
        sortOrder: existing.length + 1,
        active: body.active !== false,
        createdAt: now,
        updatedAt: now,
      };
      const saved = await createSpace(space);
      sendJson(res, 201, { ok: true, space: saved });
      return;
    }

    const id = cleanText(body.id, 80);
    if (!id) {
      sendJson(res, 400, { ok: false, error: "Missing space id." });
      return;
    }
    const patch = {};
    if (body.label !== undefined) patch.label = cleanText(body.label, 40);
    if (body.eyebrow !== undefined) patch.eyebrow = cleanText(body.eyebrow, 60);
    if (body.title !== undefined) patch.title = cleanText(body.title, 100);
    if (body.description !== undefined) patch.description = cleanText(body.description, 480);
    if (body.image !== undefined) patch.image = sanitizeImage(body.image);
    if (body.stats !== undefined) patch.stats = normalizeStats(body.stats);
    if (body.perks !== undefined) patch.perks = normalizePerks(body.perks);
    if (body.ctaLabel !== undefined) patch.ctaLabel = cleanText(body.ctaLabel, 40);
    if (body.sortOrder !== undefined) patch.sortOrder = Number(body.sortOrder);
    if (body.active !== undefined) patch.active = Boolean(body.active);

    const updated = await updateSpace(id, patch);
    if (!updated) {
      sendJson(res, 404, { ok: false, error: "Space not found." });
      return;
    }
    sendJson(res, 200, { ok: true, space: updated });
  } catch (err) {
    console.error("Admin spaces error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to manage spaces." });
  }
}
