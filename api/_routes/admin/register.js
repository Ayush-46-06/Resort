import crypto from "node:crypto";
import {
  getInitialRegisterSecret,
  hashSecret,
  setSessionCookie,
  signJwt,
  verifyHashedSecret,
} from "../../_lib/auth.js";
import {
  allowMethods,
  checkRateLimit,
  cleanText,
  isValidEmail,
  readJsonBody,
  sendJson,
} from "../../_lib/http.js";
import { createAdmin, findAdminByEmail, getSetting } from "../../_lib/store.js";

function safeCompareText(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;

  const limit = checkRateLimit(req, { keyPrefix: "admin-register", limit: 8, windowMs: 60_000 });
  if (!limit.allowed) {
    sendJson(res, 429, {
      ok: false,
      error: `Too many registration attempts. Please wait ${limit.retryAfterSec}s.`,
    });
    return;
  }

  const body = await readJsonBody(req);
  if (!body) {
    sendJson(res, 400, { ok: false, error: "Invalid JSON payload." });
    return;
  }

  const name = cleanText(body.name, 80) || "Admin";
  const email = cleanText(body.email, 120).toLowerCase();
  const password = String(body.password || "");
  const secretKey = String(body.secretKey || "").trim();

  if (!email || !isValidEmail(email)) {
    sendJson(res, 400, { ok: false, error: "Please enter a valid email address." });
    return;
  }
  if (password.length < 8) {
    sendJson(res, 400, { ok: false, error: "Password must be at least 8 characters long." });
    return;
  }
  if (!secretKey) {
    sendJson(res, 400, { ok: false, error: "Registration Secret Key is required." });
    return;
  }

  try {
    // Verify secret key against MongoDB settings (or initial env fallback if not yet changed)
    const savedSetting = await getSetting("registration_secret");
    let secretValid = false;

    if (savedSetting?.secretHash) {
      secretValid = verifyHashedSecret(secretKey, savedSetting.secretHash);
    } else {
      const initial = getInitialRegisterSecret();
      if (!initial.secret) {
        sendJson(res, 503, {
          ok: false,
          error: "ADMIN_REGISTER_SECRET is not configured on the server.",
        });
        return;
      }
      secretValid = safeCompareText(secretKey, initial.secret);
    }

    if (!secretValid) {
      sendJson(res, 403, {
        ok: false,
        error: "Invalid Registration Secret Key. Please contact the resort owner.",
      });
      return;
    }

    const existing = await findAdminByEmail(email);
    if (existing) {
      sendJson(res, 409, {
        ok: false,
        error: "An admin account with this email already exists. Please sign in.",
      });
      return;
    }

    const now = new Date().toISOString();
    const admin = await createAdmin({
      id: `adm-${crypto.randomUUID().slice(0, 12)}`,
      name,
      email,
      passwordHash: hashSecret(password),
      role: "admin",
      createdAt: now,
      lastLoginAt: now,
    });

    const token = signJwt({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: "admin",
    });

    setSessionCookie(res, token);

    sendJson(res, 201, {
      ok: true,
      token,
      admin,
      message: "Admin account created and signed in with JWT!",
    });
  } catch (err) {
    console.error("Admin register error:", err);
    sendJson(res, 500, { ok: false, error: "Could not register admin account." });
  }
}
