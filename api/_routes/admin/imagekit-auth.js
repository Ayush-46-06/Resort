import crypto from "node:crypto";
import { requireAdmin } from "../../_lib/auth.js";
import { allowMethods, sendJson } from "../../_lib/http.js";

/**
 * Generates short-lived HMAC-SHA1 upload signature parameters so the Admin Dashboard
 * can upload high-resolution images DIRECTLY to ImageKit (bypassing Vercel's 4.5MB limit!)
 * while keeping IMAGEKIT_PRIVATE_KEY strictly secret on the server.
 */
export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;
  if (!requireAdmin(req, res)) return;

  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY?.trim();
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT?.trim();

  if (!publicKey || !privateKey || !urlEndpoint) {
    sendJson(res, 503, {
      ok: false,
      error:
        "ImageKit is not configured. Please set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT in .env / Vercel Environment Variables.",
    });
    return;
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 60 * 10; // valid for 10 minutes
  const signature = crypto
    .createHmac("sha1", privateKey)
    .update(token + String(expire))
    .digest("hex");

  sendJson(res, 200, {
    ok: true,
    token,
    expire,
    signature,
    publicKey,
    urlEndpoint,
  });
}
