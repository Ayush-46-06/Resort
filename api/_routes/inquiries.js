import crypto from "node:crypto";
import {
  allowMethods,
  checkRateLimit,
  cleanPhone,
  cleanText,
  generateRef,
  isValidEmail,
  isValidPhone,
  makeWhatsAppUrl,
  readJsonBody,
  sendJson,
} from "../_lib/http.js";
import { sendFormEmails } from "../_lib/notify.js";
import { createInquiry } from "../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;

  const limit = checkRateLimit(req, { keyPrefix: "inquiries", limit: 20, windowMs: 60_000 });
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
  const serviceTheme = cleanText(body.serviceTheme || body.serviceTitle, 140) || "General Inquiry";
  const guests = cleanText(body.guests !== undefined ? String(body.guests) : "", 60);
  const message = cleanText(body.description || body.message, 1000);

  if (name.length < 2) {
    sendJson(res, 400, { ok: false, error: "Please enter your full name." });
    return;
  }
  if (!email || !isValidEmail(email)) {
    sendJson(res, 400, {
      ok: false,
      error: "Please enter a valid email address so we can reply to your inquiry.",
    });
    return;
  }
  if (!isValidPhone(phone)) {
    sendJson(res, 400, { ok: false, error: "Please enter a valid 10-digit phone number." });
    return;
  }

  const record = {
    id: crypto.randomUUID(),
    reference: generateRef("KVI"),
    name,
    phone,
    email,
    serviceTitle: serviceTheme,
    serviceTheme,
    guests,
    message,
    status: "pending",
    adminNotes: "",
    createdAt: new Date().toISOString(),
  };

  try {
    const saved = await createInquiry(record);

    const lines = [
      ["Reference ID", saved.reference],
      ["Full Name", saved.name],
      ["Email Address", saved.email],
      ["Phone Number", saved.phone],
      ["Service Theme", saved.serviceTheme],
      ["Number of Guests", saved.guests || "—"],
      ["Description", saved.message || "—"],
    ];

    const emailStatus = await sendFormEmails({
      reference: saved.reference,
      customerEmail: saved.email,
      customerName: saved.name,
      customerSubject: `We Received Your Inquiry — Kalash Vatika Resort (${saved.reference})`,
      customerHeading: "We Received Your Inquiry!",
      customerIntro: `Dear <strong>${saved.name}</strong>,<br/>Thank you for reaching out to <strong>Kalash Vatika Resort</strong>. We have received your inquiry details and our team will get back to you <strong>within 24 hours</strong>.`,
      customerFooterNote:
        "If you need immediate assistance, please call or WhatsApp our booking desk below.",
      adminSubject: `New Contact Inquiry — ${saved.reference} (${saved.serviceTheme})`,
      lines,
    });

    const whatsappUrl = makeWhatsAppUrl(
      `Hello Kalash Vatika Resort! My inquiry reference is ${saved.reference}.\n• Name: ${saved.name}\n• Email: ${saved.email}\n• Phone: ${saved.phone}\n• Service Theme: ${saved.serviceTheme}${
        saved.guests ? `\n• Guests: ${saved.guests}` : ""
      }${saved.message ? `\n• Notes: ${saved.message}` : ""}`
    );

    sendJson(res, 201, {
      ok: true,
      inquiry: saved,
      emailStatus,
      whatsappUrl,
      message:
        "We have received your inquiry! Our team will review your details and contact you within 24 hours.",
    });
  } catch (err) {
    console.error("Create inquiry error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to save inquiry. Please call us directly." });
  }
}
