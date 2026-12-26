import { allowMethods, getQuery, sendJson } from "../_lib/http.js";
import { listPastEvents } from "../_lib/store.js";
import { EVENT_CATEGORIES } from "../../src/data/pastEvents.js";

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;

  const { category = "All Events" } = getQuery(req);

  try {
    const allEvents = await listPastEvents();
    const events =
      category === "All Events" || !category
        ? allEvents
        : allEvents.filter((e) => e.category === category);

    const dynamicCategories = Array.from(
      new Set([...EVENT_CATEGORIES, ...allEvents.map((e) => e.category).filter(Boolean)])
    );

    sendJson(res, 200, {
      ok: true,
      categories: dynamicCategories,
      total: events.length,
      events,
    });
  } catch (err) {
    console.error("List past events error:", err);
    sendJson(res, 500, { ok: false, error: "Failed to load past events." });
  }
}
