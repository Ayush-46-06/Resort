import {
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
import { findAdminByEmail, listAdmins, updateAdmin } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;

  const limit = checkRateLimit(req, { keyPrefix: "admin-login", limit: 12, windowMs: 60_000 });
  if (!limit.allowed) {
    sendJson(res, 429, {
      ok: false,
      error: `Too many login attempts. Please wait ${limit.retryAfterSec}s.`,
    });
    return;
  }

  const body = await readJsonBody(req);
  const email = cleanText(body?.email, 120).toLowerCase();
  const password = String(body?.password || "");

  if (!email || !isValidEmail(email)) {
    sendJson(res, 400, { ok: false, error: "Please enter a valid admin email address." });
    return;
  }
  if (!password) {
    sendJson(res, 400, { ok: false, error: "Please enter your password." });
    return;
  }

  try {
    const admin = await findAdminByEmail(email);

    if (!admin) {
      const all = await listAdmins();
      sendJson(res, 401, {
        ok: false,
        error:
          all.length === 0
            ? "No admin account registered yet. Switch to the Register tab and create your admin account using the Secret Key."
            : "Invalid email or password.",
      });
      return;
    }

    if (!verifyHashedSecret(password, admin.passwordHash)) {
      sendJson(res, 401, { ok: false, error: "Invalid email or password." });
      return;
    }

    const now = new Date().toISOString();
    const updated = await updateAdmin(admin.id, { lastLoginAt: now });

    const token = signJwt({
      sub: admin.id,
      email: admin.email,
      name: admin.name || "Admin",
      role: "admin",
    });

    setSessionCookie(res, token);

    sendJson(res, 200, {
      ok: true,
      token,
      admin: updated || { id: admin.id, email: admin.email, name: admin.name },
    });
  } catch (err) {
    console.error("Admin login error:", err);
    sendJson(res, 500, { ok: false, error: "Could not sign in right now." });
  }
}
