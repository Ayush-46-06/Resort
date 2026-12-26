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
  createPackage,
  deletePackage,
  listPackages,
  reorderPackages,
  updatePackage,
} from "../../_lib/store.js";

function slugify(str) {
  return (
    String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48) || `pkg-${crypto.randomBytes(2).toString("hex")}`
  );
}

function normalizeHighlights(val) {
  if (Array.isArray(val)) {
    return val.map((h) => cleanText(String(h), 100)).filter(Boolean).slice(0, 12);
  }
  if (typeof val === "string") {
    return val
      .split(/\r?\n|,/)
      .map((h) => cleanText(h, 100))
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET", "POST", "PATCH", "DELETE"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === "GET") {
      const packages = await listPackages({ activeOnly: false });
      sendJson(res, 200, { ok: true, packages });
      return;
    }

    if (req.method === "DELETE") {
      const { id } = getQuery(req);
      const body = await readJsonBody(req);
      const targetId = cleanText(id || body?.id || "", 80);
      if (!targetId) {
        sendJson(res, 400, { ok: false, error: "Missing package id." });
        return;
      }
      const deleted = await deletePackage(targetId);
      if (!deleted) {
        sendJson(res, 404, { ok: false, error: "Package not found." });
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
        const packages = await reorderPackages(
          body.orderedIds.map((x) => cleanText(String(x), 80)).filter(Boolean)
        );
        sendJson(res, 200, { ok: true, packages });
        return;
      }

      const name = cleanText(body.name, 90);
      if (!name) {
        sendJson(res, 400, { ok: false, error: "Package name is required." });
        return;
      }

      const existing = await listPackages({ activeOnly: false });
      let id = slugify(name);
      if (existing.some((p) => p.id === id)) {
        id = `${id}-${crypto.randomBytes(2).toString("hex")}`;
      }
      const now = new Date().toISOString();
      const pkg = {
        id,
        badge: cleanText(body.badge, 32) || "Signature",
        featured: Boolean(body.featured),
        icon: cleanText(body.icon, 8) || "✨",
        name,
        subtitle: cleanText(body.subtitle, 180),
        idealFor: cleanText(body.idealFor, 80) || "Custom Guest Count",
        highlights: normalizeHighlights(body.highlights),
        sortOrder: existing.length + 1,
        active: body.active !== false,
        createdAt: now,
        updatedAt: now,
      };
      const saved = await createPackage(pkg);
      sendJson(res, 201, { ok: true, package: saved });
      return;
    }

    const id = cleanText(body.id, 80);
    if (!id) {
      sendJson(res, 400, { ok: false, error: "Missing package id." });
      return;
    }
    const patch = {};
    if (body.badge !== undefined) patch.badge = cleanText(body.badge, 32);
    if (body.featured !== undefined) patch.featured = Boolean(body.featured);
    if (body.icon !== undefined) patch.icon = cleanText(body.icon, 8);
    if (body.name !== undefined) patch.name = cleanText(body.name, 90);
    if (body.subtitle !== undefined) patch.subtitle = cleanText(body.subtitle, 180);
    if (body.idealFor !== undefined) patch.idealFor = cleanText(body.idealFor, 80);
    if (body.highlights !== undefined) patch.highlights = normalizeHighlights(body.highlights);
    if (body.sortOrder !== undefined) patch.sortOrder = Number(body.sortOrder);
    if (body.active !== undefined) patch.active = Boolean(body.active);

    const updated = await updatePackage(id, patch);
    if (!updated) {
      sendJson(res, 404, { ok: false, error: "Package not found." });
      return;
    }
    sendJson(res, 200, { ok: true, package: updated });
  } catch (err) {
    console.error("Admin packages error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to manage packages." });
  }
}
