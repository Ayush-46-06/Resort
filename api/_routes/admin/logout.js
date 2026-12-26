import { clearSessionCookie } from "../../_lib/auth.js";
import { allowMethods, sendJson } from "../../_lib/http.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;
  clearSessionCookie(res);
  sendJson(res, 200, { ok: true });
}
