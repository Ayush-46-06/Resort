import { allowMethods, sendJson } from "../_lib/http.js";
import {
  getStorageInfo,
  listHeroSlides,
  listPackages,
  listPastEvents,
  listServices,
  listServiceThemes,
  listSpaces,
} from "../_lib/store.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;

  try {
    const [heroSlides, pastEvents, themes, services, spaces, packages] = await Promise.all([
      listHeroSlides({ activeOnly: true }),
      listPastEvents(),
      listServiceThemes({ activeOnly: true }),
      listServices({ activeOnly: true }),
      listSpaces({ activeOnly: true }),
      listPackages({ activeOnly: true }),
    ]);
    sendJson(res, 200, {
      ok: true,
      service: "Kalash Vatika Resort API",
      timestamp: new Date().toISOString(),
      storage: getStorageInfo(),
      counts: {
        themes: themes.length,
        majorServices: services.filter((s) => s.groupType === "major").length,
        additionalServices: services.filter((s) => s.groupType === "additional").length,
        totalServices: services.length,
        spaces: spaces.length,
        packages: packages.length,
        heroSlides: heroSlides.length,
        pastEvents: pastEvents.length,
      },
    });
  } catch (err) {
    console.error("Health error:", err);
    sendJson(res, 500, { ok: false, error: "Health check failed." });
  }
}
