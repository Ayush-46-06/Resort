import crypto from "node:crypto";

const RATE_BUCKETS = new Map();

export function getClientIp(req) {
  const fwd = req.headers?.["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

export function checkRateLimit(req, { keyPrefix = "api", limit = 25, windowMs = 60_000 } = {}) {
  const ip = getClientIp(req);
  const key = `${keyPrefix}:${ip}`;
  const now = Date.now();
  const entry = RATE_BUCKETS.get(key);

  if (!entry || now > entry.resetAt) {
    RATE_BUCKETS.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (entry.count >= limit) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count };
}

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(payload));
}

export function allowMethods(req, res, methods) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.setHeader("Allow", methods.join(", "));
    res.end();
    return false;
  }
  if (!methods.includes(req.method)) {
    res.setHeader("Allow", methods.join(", "));
    sendJson(res, 405, { ok: false, error: `Method ${req.method} not allowed` });
    return false;
  }
  return true;
}

export async function readJsonBody(req, maxBytes = 64 * 1024) {
  // Vercel serverless runtime often pre-parses JSON body
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }

  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        resolve(null);
      }
    });

    req.on("error", reject);
  });
}

export function cleanText(value, maxLen = 240) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

export function cleanPhone(value) {
  if (typeof value !== "string") return "";
  const digits = value.replace(/[^\d+]/g, "");
  return digits.slice(0, 16);
}

export function isValidPhone(phone) {
  const digitsOnly = String(phone || "").replace(/\D/g, "");
  return digitsOnly.length >= 10 && digitsOnly.length <= 13;
}

export function isValidEmail(email) {
  if (!email) return true; // optional in most forms
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidIsoDate(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

export function generateRef(prefix = "KVR") {
  const year = new Date().getFullYear();
  const code = crypto.randomInt(1000, 9999);
  const tail = crypto.randomBytes(1).toString("hex").toUpperCase();
  return `${prefix}-${year}-${code}${tail}`;
}

export function getQuery(req) {
  if (req.query && typeof req.query === "object") return req.query;
  const rawUrl = req.url || "/";
  const idx = rawUrl.indexOf("?");
  if (idx === -1) return {};
  const params = new URLSearchParams(rawUrl.slice(idx + 1));
  const out = {};
  for (const [k, v] of params.entries()) out[k] = v;
  return out;
}

export function addDaysIso(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + Math.max(0, days - 1));
  return d.toISOString().slice(0, 10);
}

export function rangesOverlap(startA, daysA, startB, daysB) {
  if (!startA || !startB) return false;
  const endA = addDaysIso(startA, Number(daysA) || 1);
  const endB = addDaysIso(startB, Number(daysB) || 1);
  return startA <= endB && startB <= endA;
}

export function makeWhatsAppUrl(message) {
  return `https://wa.me/917235830554?text=${encodeURIComponent(message)}`;
}
