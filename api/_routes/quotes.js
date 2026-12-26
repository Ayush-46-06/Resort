import crypto from "node:crypto";
import {
  allowMethods,
  checkRateLimit,
  cleanPhone,
  cleanText,
  generateRef,
  isValidEmail,
  isValidIsoDate,
  isValidPhone,
  makeWhatsAppUrl,
  readJsonBody,
  sendJson,
} from "../_lib/http.js";
import { sendFormEmails } from "../_lib/notify.js";
import { createQuote } from "../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;

  const limit = checkRateLimit(req, { keyPrefix: "quotes", limit: 15, windowMs: 60_000 });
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

  const name = cleanText(body.name, 100);
  const email = cleanText(body.email, 120).toLowerCase();
  const phone = cleanPhone(body.phone);
  const eventType = cleanText(body.eventType, 120) || "Custom Resort Event";
  const startDate = cleanText(body.startDate, 12);
  const guestCount = Math.min(2000, Math.max(10, Number(body.guestCount) || 100));
  const days = Math.min(14, Math.max(1, Number(body.days) || 1));
  const addons = Array.isArray(body.addons)
    ? body.addons.slice(0, 12).map((a) => cleanText(String(a), 80)).filter(Boolean)
    : [];
  const notes = cleanText(body.notes, 600);

  if (name.length < 2) {
    sendJson(res, 400, { ok: false, error: "Please enter your name to request your quote." });
    return;
  }
  if (!email || !isValidEmail(email)) {
    sendJson(res, 400, {
      ok: false,
      error: "Please enter a valid email address so we can send your quotation.",
    });
    return;
  }
  if (!isValidPhone(phone)) {
    sendJson(res, 400, { ok: false, error: "Please enter a valid 10-digit phone number." });
    return;
  }
  if (startDate && !isValidIsoDate(startDate)) {
    sendJson(res, 400, { ok: false, error: "Invalid start date format." });
    return;
  }

  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    reference: generateRef("KVQ"),
    name,
    email,
    phone,
    eventType,
    startDate,
    guestCount,
    days,
    addons,
    notes,
    status: "pending",
    adminNotes: "",
    createdAt: now,
    updatedAt: now,
  };

  try {
    const saved = await createQuote(record);

    const lines = [
      ["Reference ID", saved.reference],
      ["Full Name", saved.name],
      ["Email Address", saved.email],
      ["Phone Number", saved.phone],
      ["Occasion", saved.eventType],
      ["Preferred Date", saved.startDate || "Flexible"],
      ["Expected Guests", String(saved.guestCount)],
      ["Duration", `${saved.days} ${saved.days === 1 ? "Day" : "Days"}`],
      ["Selected Facilities", saved.addons.join(", ") || "Standard Resort Booking"],
      ["Notes", saved.notes || "—"],
    ];

    const emailStatus = await sendFormEmails({
      reference: saved.reference,
      customerEmail: saved.email,
      customerName: saved.name,
      customerSubject: `Your Quotation Request Received — Kalash Vatika Resort (${saved.reference})`,
      customerHeading: "We Will Send Your Quotation Within 24 Hours!",
      customerIntro: `Dear <strong>${saved.name}</strong>,<br/>We have received your custom event details and selected facilities for <strong>Kalash Vatika Resort</strong>. Our team is preparing your personalized quotation and will send it to you <strong>within 24 hours</strong>.`,
      customerFooterNote:
        "Want to discuss menu options or visit the resort in person? Call or WhatsApp us anytime using the contact below.",
      adminSubject: `New Quotation Request — ${saved.reference} (${saved.name})`,
      lines,
    });

    const whatsappUrl = makeWhatsAppUrl(
      `Hello Kalash Vatika Resort! My custom quote reference is ${saved.reference}.\n• Name: ${saved.name}\n• Email: ${saved.email}\n• Phone: ${saved.phone}\n• Occasion: ${saved.eventType}\n• Guests: ${saved.guestCount}\n• Duration: ${saved.days} ${saved.days === 1 ? "Day" : "Days"}\n• Date: ${saved.startDate || "Flexible"}\n• Selected Facilities: ${saved.addons.join(", ") || "Standard Venue"}`
    );

    sendJson(res, 201, {
      ok: true,
      quote: saved,
      emailStatus,
      whatsappUrl,
      message:
        "We have received your details! We will send you your customized quotation within 24 hours.",
    });
  } catch (err) {
    console.error("Create quote error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to save quote request." });
  }
}
