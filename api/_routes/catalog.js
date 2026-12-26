import { allowMethods, getQuery, sendJson } from "../_lib/http.js";
import { listPackages, listServices, listServiceThemes, listSpaces } from "../_lib/store.js";
import {
  BRAND,
  FAQS,
  INFRASTRUCTURE_PILLARS,
} from "../../src/data/resortData.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;

  const { group = "all", category = "", q = "" } = getQuery(req);
  const query = String(q).trim().toLowerCase();

  try {
    const [themes, allServices, spaces, packages] = await Promise.all([
      listServiceThemes({ activeOnly: true }),
      listServices({
        activeOnly: true,
        q: query,
      }),
      listSpaces({ activeOnly: true }),
      listPackages({ activeOnly: true }),
    ]);

    let majorServices = allServices.filter((s) => s.groupType === "major");
    let educationServices = allServices.filter((s) => s.groupType === "additional");

    if (category) {
      majorServices = majorServices.filter((s) => (s.themeId || s.categoryId) === category);
      educationServices = educationServices.filter(
        (s) =>
          (s.themeId || s.categoryId) === category ||
          (s.category || "").toLowerCase() === category.toLowerCase()
      );
    }

    sendJson(res, 200, {
      ok: true,
      brand: BRAND,
      themes,
      services: allServices,
      majorServices: group === "education" || group === "additional" ? [] : majorServices,
      educationServices: group === "major" ? [] : educationServices,
      venues: spaces,
      spaces,
      packages,
      infrastructure: INFRASTRUCTURE_PILLARS,
      faqs: FAQS,
    });
  } catch (err) {
    console.error("Catalog API error:", err);
    sendJson(res, 500, { ok: false, error: "Could not load catalog." });
  }
}
