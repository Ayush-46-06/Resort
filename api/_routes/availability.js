import {
  allowMethods,
  cleanText,
  isValidIsoDate,
  rangesOverlap,
  readJsonBody,
  sendJson,
} from "../_lib/http.js";
import { listBookings } from "../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;

  const body = await readJsonBody(req);
  if (!body) {
    sendJson(res, 400, { ok: false, error: "Invalid JSON payload" });
    return;
  }

  const startDate = cleanText(body.startDate || "", 12);
  const days = Math.min(14, Math.max(1, Number(body.days) || 1));

  if (!startDate || !isValidIsoDate(startDate)) {
    sendJson(res, 400, { ok: false, error: "Please provide a valid start date (YYYY-MM-DD)." });
    return;
  }

  try {
    const allBookings = await listBookings();
    const confirmedConflicts = allBookings.filter(
      (b) => b.status === "confirmed" && rangesOverlap(startDate, days, b.startDate, b.days)
    );
    const pendingHolds = allBookings.filter(
      (b) =>
        (b.status === "pending" || b.status === "contacted") &&
        rangesOverlap(startDate, days, b.startDate, b.days)
    );

    const available = confirmedConflicts.length === 0;
    const message = available
      ? pendingHolds.length > 0
        ? `Available to inquire (${pendingHolds.length} tentative inquiry on these dates).`
        : "Great news! Your selected dates are currently open at Kalash Vatika Resort."
      : "These dates already have a confirmed booking. Please contact us or choose nearby dates.";

    sendJson(res, 200, {
      ok: true,
      available,
      confirmedCount: confirmedConflicts.length,
      pendingCount: pendingHolds.length,
      message,
    });
  } catch (err) {
    console.error("Availability check error:", err);
    sendJson(res, 500, { ok: false, error: "Could not check availability right now." });
  }
}
