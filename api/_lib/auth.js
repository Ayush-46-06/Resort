import crypto from "node:crypto";
import { sendJson } from "./http.js";

const COOKIE_NAME = "kvr_admin_jwt";
const TOKEN_TTL_SEC = 60 * 60 * 24; // 24 hours

function isVercelProd() {
  return process.env.VERCEL_ENV === "production";
}

function getJwtSecret() {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;

  const fallbackSeed = process.env.ADMIN_PASSWORD?.trim() || "kalash-vatika-dev-secret";
  if (isVercelProd() && !envSecret && !process.env.ADMIN_PASSWORD?.trim()) {
    return "";
  }
  return crypto
    .createHash("sha256")
    .update(`kalash-vatika-jwt:${fallbackSeed}`)
    .digest("hex");
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// ---------- Password & Secret Hashing (scrypt + random salt) ----------
export function hashSecret(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(plain), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyHashedSecret(plain, stored) {
  if (!plain || !stored || typeof stored !== "string") return false;
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(String(plain), salt, 64);
    const keyBuf = Buffer.from(keyHex, "hex");
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

export function getInitialRegisterSecret() {
  const fromEnv =
    process.env.ADMIN_REGISTER_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim();
  if (fromEnv) return { secret: fromEnv, source: "env" };
  if (isVercelProd()) return { secret: "", source: "missing" };
  return { secret: "kalash2026", source: "default" };
}

// ---------- Standard HS256 JWT (RFC 7519) ----------
function base64UrlEncode(input) {
  return Buffer.from(input).toString("base64url");
}

export function signJwt({ sub, email, name = "Admin", role = "admin" }) {
  const secret = getJwtSecret();
  if (!secret) throw new Error("JWT secret is not configured.");

  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub,
      email,
      name,
      role,
      iat: nowSec,
      exp: nowSec + TOKEN_TTL_SEC,
    })
  );
  const signingInput = `${header}.${payload}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(signingInput)
    .digest("base64url");
  return `${signingInput}.${sig}`;
}

export function verifyJwt(token) {
  if (!token || typeof token !== "string") return null;
  const secret = getJwtSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sig] = parts;

  try {
    const header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8"));
    if (header.alg !== "HS256") return null;
  } catch {
    return null;
  }

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.role !== "admin") return null;
    if (typeof payload.exp !== "number" || nowSec >= payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(req) {
  const raw = req.headers?.cookie || "";
  const out = {};
  raw.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const k = part.slice(0, idx).trim();
    const v = decodeURIComponent(part.slice(idx + 1).trim());
    out[k] = v;
  });
  return out;
}

export function setSessionCookie(res, token) {
  const secure = process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${TOKEN_TTL_SEC}`,
  ];
  if (secure) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

export function clearSessionCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

export function extractToken(req) {
  const auth = req.headers?.authorization || "";
  if (auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req);
  return cookies[COOKIE_NAME] || "";
}

export function requireAdmin(req, res) {
  const secret = getJwtSecret();
  if (!secret) {
    sendJson(res, 503, {
      ok: false,
      error: "SESSION_SECRET is not configured in Vercel Environment Variables.",
    });
    return false;
  }
  const token = extractToken(req);
  const payload = verifyJwt(token);
  if (!payload) {
    sendJson(res, 401, {
      ok: false,
      error: "Session expired or unauthorized. Please sign in with your email and password.",
    });
    return false;
  }
  req.admin = payload;
  return true;
}
