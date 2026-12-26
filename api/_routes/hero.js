import { allowMethods, sendJson } from "../_lib/http.js";
import { listHeroSlides } from "../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;

  try {
    const slides = await listHeroSlides({ activeOnly: true });
    sendJson(res, 200, {
      ok: true,
      total: slides.length,
      slides,
    });
  } catch (err) {
    console.error("List hero slides error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to load hero slides." });
  }
}
