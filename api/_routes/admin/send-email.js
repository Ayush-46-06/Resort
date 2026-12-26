import { requireAdmin } from "../../_lib/auth.js";
import {
  allowMethods,
  cleanText,
  isValidEmail,
  readJsonBody,
  sendJson,
} from "../../_lib/http.js";
import { sendAdminReplyEmail } from "../../_lib/notify.js";
import { updateBooking, updateInquiry, updateQuote } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;
  if (!requireAdmin(req, res)) return;

  const body = await readJsonBody(req);
  if (!body) {
    sendJson(res, 400, { ok: false, error: "Invalid JSON payload." });
    return;
  }

  const to = cleanText(body.to, 120).toLowerCase();
  const toName = cleanText(body.toName, 100);
  const subject = cleanText(body.subject, 160);
  const reference = cleanText(body.reference, 40);
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 3000) : "";
  const lines = Array.isArray(body.lines)
    ? body.lines
        .slice(0, 12)
        .filter((pair) => Array.isArray(pair) && pair.length >= 2)
        .map(([k, v]) => [cleanText(String(k), 60), cleanText(String(v), 240)])
    : [];

  if (!to || !isValidEmail(to)) {
    sendJson(res, 400, { ok: false, error: "Please enter a valid recipient email address." });
    return;
  }
  if (!subject || !message) {
    sendJson(res, 400, { ok: false, error: "Subject and message body are required." });
    return;
  }

  try {
    const result = await sendAdminReplyEmail({
      to,
      toName,
      subject,
      reference,
      message,
      lines,
    });

    if (!result.sent) {
      sendJson(res, 502, {
        ok: false,
        error: result.skipped
          ? "Brevo email is not configured. Check BREVO_API_KEY and BREVO_SENDER_EMAIL in .env."
          : "Email provider rejected the message. Please verify sender credentials.",
      });
      return;
    }

    // Optionally mark record status as "contacted"
    if (body.markContacted && body.recordId) {
      const kind = cleanText(body.kind || "booking", 20);
      const id = cleanText(body.recordId, 80);
      if (kind === "quote") await updateQuote(id, { status: "contacted" });
      else if (kind === "inquiry") await updateInquiry(id, { status: "contacted" });
      else await updateBooking(id, { status: "contacted" });
    }

    sendJson(res, 200, {
      ok: true,
      result,
      message: `Email sent successfully to ${to}!`,
    });
  } catch (err) {
    console.error("Admin send email error:", err);
    sendJson(res, 500, { ok: false, error: "Could not send email right now." });
  }
}
