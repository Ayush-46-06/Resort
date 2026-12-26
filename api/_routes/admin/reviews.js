import { requireAdmin } from "../../_lib/auth.js";
import {
  allowMethods,
  cleanText,
  getQuery,
  readJsonBody,
  sendJson,
} from "../../_lib/http.js";
import { deleteTestimonial, updateTestimonialStatus } from "../../_lib/store.js";

const VALID_STATUSES = ["pending", "approved", "rejected"];

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["PATCH", "DELETE"])) return;
  if (!requireAdmin(req, res)) return;

  if (req.method === "DELETE") {
    const { id } = getQuery(req);
    const body = await readJsonBody(req);
    const targetId = cleanText(id || body?.id || "", 80);
    if (!targetId) {
      sendJson(res, 400, { ok: false, error: "Missing review id." });
      return;
    }
    const deleted = await deleteTestimonial(targetId);
    if (!deleted) {
      sendJson(res, 404, { ok: false, error: "Review not found." });
      return;
    }
    sendJson(res, 200, { ok: true, deletedId: targetId });
    return;
  }

  const body = await readJsonBody(req);
  const id = cleanText(body?.id, 80);
  const status = cleanText(body?.status, 24);

  if (!id || !VALID_STATUSES.includes(status)) {
    sendJson(res, 400, { ok: false, error: "Invalid review id or status." });
    return;
  }

  const updated = await updateTestimonialStatus(id, status);
  if (!updated) {
    sendJson(res, 404, { ok: false, error: "Review not found." });
    return;
  }
  sendJson(res, 200, { ok: true, item: updated });
}
