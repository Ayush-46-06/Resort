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
import { createBooking } from "../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;

  const limit = checkRateLimit(req, { keyPrefix: "bookings", limit: 15, windowMs: 60_000 });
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
  const eventType = cleanText(body.eventType, 120) || "General Resort Booking";
  const startDate = cleanText(body.startDate, 12);
  const days = Math.min(14, Math.max(1, Number(body.days) || 1));
  const guests = cleanText(body.guests, 60) || "100 – 250 Guests";
  const notes = cleanText(body.notes, 600);

  if (name.length < 2) {
    sendJson(res, 400, { ok: false, error: "Please enter your full name." });
    return;
  }
  if (!email || !isValidEmail(email)) {
    sendJson(res, 400, {
      ok: false,
      error: "Please enter a valid email address so we can send your confirmation.",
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
    reference: generateRef("KVR"),
    name,
    phone,
    email,
    eventType,
    startDate,
    days,
    guests,
    notes,
    status: "pending",
    adminNotes: "",
    createdAt: now,
    updatedAt: now,
  };

  try {
    const saved = await createBooking(record);

    const lines = [
      ["Reference ID", saved.reference],
      ["Full Name", saved.name],
      ["Email Address", saved.email],
      ["Phone Number", saved.phone],
      ["Occasion / Purpose", saved.eventType],
      ["Start Date", saved.startDate || "Flexible"],
      ["Duration", `${saved.days} ${saved.days === 1 ? "Day" : "Days"}`],
      ["Estimated Guests", saved.guests],
      ["Notes / Facilities", saved.notes || "—"],
    ];

    const emailStatus = await sendFormEmails({
      reference: saved.reference,
      customerEmail: saved.email,
      customerName: saved.name,
      customerSubject: `Thank You for Booking — Kalash Vatika Resort (${saved.reference})`,
      customerHeading: "Thank You for Booking!",
      customerIntro: `Dear <strong>${saved.name}</strong>,<br/>Thank you for booking <strong>Kalash Vatika Resort</strong>. We have received your booking details and our hospitality team will contact you with confirmation and your customized plan <strong>within 24 hours</strong>.`,
      customerFooterNote:
        "If your date is urgent, feel free to call or WhatsApp us directly using the details below.",
      adminSubject: `New Booking Request — ${saved.reference} (${saved.name})`,
      lines,
    });

    const whatsappUrl = makeWhatsAppUrl(
      `Hello Kalash Vatika Resort! My booking reference is ${saved.reference}.\n• Name: ${saved.name}\n• Email: ${saved.email}\n• Phone: ${saved.phone}\n• Occasion: ${saved.eventType}\n• Start Date: ${saved.startDate || "Flexible"}\n• Duration: ${saved.days} ${saved.days === 1 ? "Day" : "Days"}\n• Guests: ${saved.guests}`
    );

    sendJson(res, 201, {
      ok: true,
      booking: saved,
      emailStatus,
      whatsappUrl,
      message:
        "Thank you for booking! We have received your details and our team will contact you with confirmation within 24 hours.",
    });
  } catch (err) {
    console.error("Create booking error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to save booking inquiry. Please call us." });
  }
}
