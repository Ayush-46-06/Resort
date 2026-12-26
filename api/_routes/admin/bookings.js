import { requireAdmin } from "../../_lib/auth.js";
import {
  allowMethods,
  cleanText,
  getQuery,
  readJsonBody,
  sendJson,
} from "../../_lib/http.js";
import {
  deleteBooking,
  updateBooking,
  updateInquiry,
  updateQuote,
} from "../../_lib/store.js";

const VALID_STATUSES = ["pending", "contacted", "confirmed", "cancelled"];

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["PATCH", "DELETE"])) return;
  if (!requireAdmin(req, res)) return;

  if (req.method === "DELETE") {
    const { id } = getQuery(req);
    const body = await readJsonBody(req);
    const targetId = cleanText(id || body?.id || "", 80);
    if (!targetId) {
      sendJson(res, 400, { ok: false, error: "Missing booking id." });
      return;
    }
    const deleted = await deleteBooking(targetId);
    if (!deleted) {
      sendJson(res, 404, { ok: false, error: "Booking not found." });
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

  const kind = cleanText(body.kind || "booking", 20);
  const id = cleanText(body.id, 80);
  const status = body.status !== undefined ? cleanText(body.status, 24) : undefined;
  const adminNotes =
    body.adminNotes !== undefined ? cleanText(body.adminNotes, 500) : undefined;

  if (!id) {
    sendJson(res, 400, { ok: false, error: "Missing record id." });
    return;
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    sendJson(res, 400, { ok: false, error: "Invalid status value." });
    return;
  }

  try {
    const patch = { status, adminNotes };
    let updated = null;
    if (kind === "quote") {
      updated = await updateQuote(id, patch);
    } else if (kind === "inquiry") {
      updated = await updateInquiry(id, patch);
    } else {
      updated = await updateBooking(id, patch);
    }

    if (!updated) {
      sendJson(res, 404, { ok: false, error: "Record not found." });
      return;
    }
    sendJson(res, 200, { ok: true, item: updated });
  } catch (err) {
    console.error("Admin update error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to update record." });
  }
}
