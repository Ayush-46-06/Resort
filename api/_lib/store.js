import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { MongoClient } from "mongodb";
import { DEFAULT_HERO_SLIDES } from "../../src/data/heroSlides.js";
import { PAST_EVENTS } from "../../src/data/pastEvents.js";
import {
  EDUCATION_SERVICES,
  MAJOR_SERVICES,
  PACKAGES,
  SERVICE_THEMES,
  TESTIMONIALS,
  VENUE_SPACES,
} from "../../src/data/resortData.js";

const IS_VERCEL = process.env.VERCEL === "1";

const JSON_FILE = IS_VERCEL
  ? "/tmp/kalash-vatika-store.json"
  : path.join(process.cwd(), ".data", "store.json");

// Read dynamically so Vite's loadEnv() populates process.env cleanly before first call
function getMongoUri() {
  return process.env.MONGODB_URI?.trim() || "";
}

function getMongoDbName() {
  return process.env.MONGODB_DB?.trim() || "kalash_vatika";
}

// Global cached client across serverless warm invocations (Vercel + MongoDB best practice)
const globalCache = globalThis;

function getSeedTestimonials() {
  return TESTIMONIALS.map((t, idx) => ({
    id: `seed-review-${idx + 1}`,
    name: t.name,
    occasion: t.occasion,
    rating: t.rating,
    quote: t.quote,
    status: "approved",
    createdAt: new Date(Date.now() - (idx + 1) * 86_400_000 * 7).toISOString(),
  }));
}

function getSeedHeroSlides() {
  const now = new Date().toISOString();
  return DEFAULT_HERO_SLIDES.map((s, idx) => ({
    ...s,
    sortOrder: s.sortOrder ?? idx + 1,
    active: s.active !== false,
    sourceEventId: s.sourceEventId || null,
    createdAt: now,
    updatedAt: now,
  }));
}

function getSeedPastEvents() {
  const base = Date.now();
  return PAST_EVENTS.map((ev, idx) => ({
    ...ev,
    highlights: Array.isArray(ev.highlights) ? ev.highlights : [],
    snapshots: Array.isArray(ev.snapshots) ? ev.snapshots : [],
    createdAt: new Date(base - idx * 86_400_000 * 10).toISOString(),
    updatedAt: new Date(base - idx * 86_400_000 * 10).toISOString(),
  }));
}

function getSeedServiceThemes() {
  const now = new Date().toISOString();
  return SERVICE_THEMES.map((t, idx) => ({
    id: t.id,
    title: t.title,
    tagline: t.tagline,
    image: t.image,
    iconKey: t.id,
    sortOrder: idx + 1,
    active: true,
    createdAt: now,
    updatedAt: now,
  }));
}

function getSeedServices() {
  const now = new Date().toISOString();
  const major = MAJOR_SERVICES.map((s, idx) => ({
    id: s.id,
    themeId: s.categoryId,
    categoryId: s.categoryId,
    groupType: "major",
    icon: s.icon,
    title: s.title,
    detail: s.detail,
    highlights: s.highlights || [],
    capacity: s.capacity || "",
    image: s.image,
    category: s.categoryId,
    sortOrder: idx + 1,
    active: true,
    createdAt: now,
    updatedAt: now,
  }));
  const additional = EDUCATION_SERVICES.map((s, idx) => ({
    id: s.id,
    themeId: "education",
    categoryId: "education",
    groupType: "additional",
    icon: s.icon,
    code: s.code || String(idx + 1).padStart(2, "0"),
    title: s.title,
    detail: s.detail,
    highlights: s.features || [],
    features: s.features || [],
    capacity: s.category || "Additional Service",
    category: s.category || "Academic",
    image:
      s.image ||
      (s.category === "Safety"
        ? "/images/services/safety-training.jpg"
        : s.category === "Academic"
        ? "/images/services/study-library.jpg"
        : "/images/services/seminar-hall.jpg"),
    sortOrder: idx + 1,
    active: true,
    createdAt: now,
    updatedAt: now,
  }));
  return [...major, ...additional];
}

function getSeedSpaces() {
  const now = new Date().toISOString();
  return VENUE_SPACES.map((v, idx) => ({
    ...v,
    stats: Array.isArray(v.stats) ? v.stats : [],
    perks: Array.isArray(v.perks) ? v.perks : [],
    sortOrder: idx + 1,
    active: true,
    createdAt: now,
    updatedAt: now,
  }));
}

function getSeedPackages() {
  const now = new Date().toISOString();
  return PACKAGES.map((p, idx) => ({
    ...p,
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    featured: Boolean(p.featured),
    sortOrder: idx + 1,
    active: true,
    createdAt: now,
    updatedAt: now,
  }));
}

export function getStorageInfo() {
  if (getMongoUri()) {
    return {
      mode: "mongodb",
      persistent: true,
      label: `MongoDB (${getMongoDbName()})`,
    };
  }
  if (IS_VERCEL) {
    return {
      mode: "vercel-tmp",
      persistent: false,
      label: "Temporary Vercel /tmp (Set MONGODB_URI for permanent storage)",
    };
  }
  return {
    mode: "local-json",
    persistent: true,
    label: "Local File (.data/store.json — set MONGODB_URI for MongoDB)",
  };
}

function stripMongoId(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
}

async function getMongoDb() {
  const uri = getMongoUri();
  if (!uri) return null;

  if (!globalCache.__kvrMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    globalCache.__kvrMongoClientPromise = client.connect().catch((err) => {
      globalCache.__kvrMongoClientPromise = null;
      throw err;
    });
  }

  const client = await globalCache.__kvrMongoClientPromise;
  const db = client.db(getMongoDbName());

  if (!globalCache.__kvrMongoSeeded) {
    await Promise.all([
      db.collection("bookings").createIndex({ id: 1 }, { unique: true }),
      db.collection("bookings").createIndex({ reference: 1 }, { unique: true }),
      db.collection("quotes").createIndex({ id: 1 }, { unique: true }),
      db.collection("inquiries").createIndex({ id: 1 }, { unique: true }),
      db.collection("testimonials").createIndex({ id: 1 }, { unique: true }),
      db.collection("hero_slides").createIndex({ id: 1 }, { unique: true }),
      db.collection("hero_slides").createIndex({ sortOrder: 1 }),
      db.collection("past_events").createIndex({ id: 1 }, { unique: true }),
      db.collection("service_themes").createIndex({ id: 1 }, { unique: true }),
      db.collection("service_themes").createIndex({ sortOrder: 1 }),
      db.collection("services").createIndex({ id: 1 }, { unique: true }),
      db.collection("services").createIndex({ themeId: 1, sortOrder: 1 }),
      db.collection("spaces").createIndex({ id: 1 }, { unique: true }),
      db.collection("spaces").createIndex({ sortOrder: 1 }),
      db.collection("packages").createIndex({ id: 1 }, { unique: true }),
      db.collection("packages").createIndex({ sortOrder: 1 }),
      db.collection("admins").createIndex({ id: 1 }, { unique: true }),
      db.collection("admins").createIndex({ email: 1 }, { unique: true }),
      db.collection("settings").createIndex({ key: 1 }, { unique: true }),
    ]);

    if ((await db.collection("testimonials").countDocuments()) === 0) {
      await db.collection("testimonials").insertMany(getSeedTestimonials());
    }
    if ((await db.collection("hero_slides").countDocuments()) === 0) {
      await db.collection("hero_slides").insertMany(getSeedHeroSlides());
    }
    if ((await db.collection("past_events").countDocuments()) === 0) {
      await db.collection("past_events").insertMany(getSeedPastEvents());
    }
    if ((await db.collection("service_themes").countDocuments()) === 0) {
      await db.collection("service_themes").insertMany(getSeedServiceThemes());
    }
    if ((await db.collection("services").countDocuments()) === 0) {
      await db.collection("services").insertMany(getSeedServices());
    }
    if ((await db.collection("spaces").countDocuments()) === 0) {
      await db.collection("spaces").insertMany(getSeedSpaces());
    }
    if ((await db.collection("packages").countDocuments()) === 0) {
      await db.collection("packages").insertMany(getSeedPackages());
    }

    globalCache.__kvrMongoSeeded = true;
  }

  return db;
}

// ---------- File fallback helpers ----------
async function readFileStore() {
  try {
    const raw = await fs.readFile(JSON_FILE, "utf8");
    const data = JSON.parse(raw);
    return {
      bookings: Array.isArray(data.bookings) ? data.bookings : [],
      quotes: Array.isArray(data.quotes) ? data.quotes : [],
      inquiries: Array.isArray(data.inquiries) ? data.inquiries : [],
      testimonials:
        Array.isArray(data.testimonials) && data.testimonials.length > 0
          ? data.testimonials
          : getSeedTestimonials(),
      heroSlides:
        Array.isArray(data.heroSlides) && data.heroSlides.length > 0
          ? data.heroSlides
          : getSeedHeroSlides(),
      pastEvents:
        Array.isArray(data.pastEvents) && data.pastEvents.length > 0
          ? data.pastEvents
          : getSeedPastEvents(),
      serviceThemes:
        Array.isArray(data.serviceThemes) && data.serviceThemes.length > 0
          ? data.serviceThemes
          : getSeedServiceThemes(),
      services:
        Array.isArray(data.services) && data.services.length > 0
          ? data.services
          : getSeedServices(),
      spaces:
        Array.isArray(data.spaces) && data.spaces.length > 0
          ? data.spaces
          : getSeedSpaces(),
      packages:
        Array.isArray(data.packages) && data.packages.length > 0
          ? data.packages
          : getSeedPackages(),
      admins: Array.isArray(data.admins) ? data.admins : [],
      settings: Array.isArray(data.settings) ? data.settings : [],
    };
  } catch {
    return {
      bookings: [],
      quotes: [],
      inquiries: [],
      testimonials: getSeedTestimonials(),
      heroSlides: getSeedHeroSlides(),
      pastEvents: getSeedPastEvents(),
      serviceThemes: getSeedServiceThemes(),
      services: getSeedServices(),
      spaces: getSeedSpaces(),
      packages: getSeedPackages(),
      admins: [],
      settings: [],
    };
  }
}

async function writeFileStore(data) {
  await fs.mkdir(path.dirname(JSON_FILE), { recursive: true });
  await fs.writeFile(JSON_FILE, JSON.stringify(data, null, 2), "utf8");
}

// ---------- Bookings ----------
export async function createBooking(record) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("bookings").insertOne({ ...record });
    return record;
  }
  const db = await readFileStore();
  db.bookings.unshift(record);
  await writeFileStore(db);
  return record;
}

export async function listBookings() {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo
      .collection("bookings")
      .find({})
      .sort({ createdAt: -1 })
      .limit(300)
      .toArray();
    return docs.map(stripMongoId);
  }
  const db = await readFileStore();
  return db.bookings;
}

export async function updateBooking(id, patch) {
  const now = new Date().toISOString();
  const updateFields = { updatedAt: now };
  if (patch.status !== undefined) updateFields.status = patch.status;
  if (patch.adminNotes !== undefined) updateFields.adminNotes = patch.adminNotes;

  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("bookings")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  db.bookings[idx] = { ...db.bookings[idx], ...updateFields };
  await writeFileStore(db);
  return db.bookings[idx];
}

export async function deleteBooking(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("bookings").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.bookings.length;
  db.bookings = db.bookings.filter((b) => b.id !== id);
  if (db.bookings.length === before) return false;
  await writeFileStore(db);
  return true;
}

// ---------- Quotes ----------
export async function createQuote(record) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("quotes").insertOne({ ...record });
    return record;
  }
  const db = await readFileStore();
  db.quotes.unshift(record);
  await writeFileStore(db);
  return record;
}

export async function listQuotes() {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo
      .collection("quotes")
      .find({})
      .sort({ createdAt: -1 })
      .limit(300)
      .toArray();
    return docs.map(stripMongoId);
  }
  const db = await readFileStore();
  return db.quotes;
}

export async function updateQuote(id, patch) {
  const now = new Date().toISOString();
  const updateFields = { updatedAt: now };
  if (patch.status !== undefined) updateFields.status = patch.status;
  if (patch.adminNotes !== undefined) updateFields.adminNotes = patch.adminNotes;

  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("quotes")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.quotes.findIndex((q) => q.id === id);
  if (idx === -1) return null;
  db.quotes[idx] = { ...db.quotes[idx], ...updateFields };
  await writeFileStore(db);
  return db.quotes[idx];
}

// ---------- Inquiries ----------
export async function createInquiry(record) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("inquiries").insertOne({ ...record });
    return record;
  }
  const db = await readFileStore();
  db.inquiries.unshift(record);
  await writeFileStore(db);
  return record;
}

export async function listInquiries() {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo
      .collection("inquiries")
      .find({})
      .sort({ createdAt: -1 })
      .limit(300)
      .toArray();
    return docs.map(stripMongoId);
  }
  const db = await readFileStore();
  return db.inquiries;
}

export async function updateInquiry(id, patch) {
  const updateFields = {};
  if (patch.status !== undefined) updateFields.status = patch.status;
  if (patch.adminNotes !== undefined) updateFields.adminNotes = patch.adminNotes;

  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("inquiries")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  db.inquiries[idx] = { ...db.inquiries[idx], ...updateFields };
  await writeFileStore(db);
  return db.inquiries[idx];
}

// ---------- Testimonials ----------
export async function createTestimonial(record) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("testimonials").insertOne({ ...record });
    return record;
  }
  const db = await readFileStore();
  db.testimonials.unshift(record);
  await writeFileStore(db);
  return record;
}

export async function listTestimonials({ approvedOnly = false } = {}) {
  const mongo = await getMongoDb();
  if (mongo) {
    const query = approvedOnly ? { status: "approved" } : {};
    const docs = await mongo
      .collection("testimonials")
      .find(query)
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();
    return docs.map(stripMongoId);
  }
  const db = await readFileStore();
  return approvedOnly
    ? db.testimonials.filter((r) => r.status === "approved")
    : db.testimonials;
}

export async function updateTestimonialStatus(id, status) {
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("testimonials")
      .findOneAndUpdate({ id }, { $set: { status } }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.testimonials.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  db.testimonials[idx] = { ...db.testimonials[idx], status };
  await writeFileStore(db);
  return db.testimonials[idx];
}

export async function deleteTestimonial(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("testimonials").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.testimonials.length;
  db.testimonials = db.testimonials.filter((r) => r.id !== id);
  if (db.testimonials.length === before) return false;
  await writeFileStore(db);
  return true;
}

// ---------- Hero Slides ----------
export async function listHeroSlides({ activeOnly = false } = {}) {
  const mongo = await getMongoDb();
  if (mongo) {
    const query = activeOnly ? { active: true } : {};
    const docs = await mongo
      .collection("hero_slides")
      .find(query)
      .sort({ sortOrder: 1, createdAt: 1 })
      .toArray();
    return docs.map(stripMongoId);
  }
  const db = await readFileStore();
  const sorted = [...db.heroSlides].sort(
    (a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0)
  );
  return activeOnly ? sorted.filter((s) => s.active !== false) : sorted;
}

export async function createHeroSlide(slide) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("hero_slides").insertOne({ ...slide });
    return slide;
  }
  const db = await readFileStore();
  db.heroSlides.push(slide);
  await writeFileStore(db);
  return slide;
}

export async function updateHeroSlide(id, patch) {
  const now = new Date().toISOString();
  const updateFields = { updatedAt: now };
  for (const key of [
    "badgeLabel",
    "badgeText",
    "headline",
    "description",
    "ctaLabel",
    "ctaHref",
    "title",
    "subtitle",
    "image",
    "sortOrder",
    "active",
  ]) {
    if (patch[key] !== undefined) {
      updateFields[key] =
        key === "sortOrder"
          ? Number(patch[key])
          : key === "active"
          ? Boolean(patch[key])
          : patch[key];
    }
  }

  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("hero_slides")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.heroSlides.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  db.heroSlides[idx] = { ...db.heroSlides[idx], ...updateFields };
  await writeFileStore(db);
  return db.heroSlides[idx];
}

export async function reorderHeroSlides(orderedIds) {
  const now = new Date().toISOString();
  const mongo = await getMongoDb();
  if (mongo) {
    const ops = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { id },
        update: { $set: { sortOrder: idx + 1, updatedAt: now } },
      },
    }));
    if (ops.length > 0) await mongo.collection("hero_slides").bulkWrite(ops);
    return listHeroSlides({ activeOnly: false });
  }
  const idToOrder = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  const db = await readFileStore();
  db.heroSlides = db.heroSlides.map((s) =>
    idToOrder.has(s.id) ? { ...s, sortOrder: idToOrder.get(s.id), updatedAt: now } : s
  );
  await writeFileStore(db);
  return listHeroSlides({ activeOnly: false });
}

export async function deleteHeroSlide(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("hero_slides").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.heroSlides.length;
  db.heroSlides = db.heroSlides.filter((s) => s.id !== id);
  if (db.heroSlides.length === before) return false;
  await writeFileStore(db);
  return true;
}

// ---------- Past Events ----------
export async function listPastEvents({ category } = {}) {
  const mongo = await getMongoDb();
  const [events, heroSlides] = await Promise.all([
    mongo
      ? mongo
          .collection("past_events")
          .find({})
          .sort({ createdAt: -1 })
          .toArray()
          .then((docs) => docs.map(stripMongoId))
      : readFileStore().then((db) => db.pastEvents),
    listHeroSlides({ activeOnly: false }),
  ]);

  const heroByEventId = new Map();
  for (const s of heroSlides) {
    if (s.sourceEventId) heroByEventId.set(s.sourceEventId, s);
  }

  const enriched = events.map((ev) => {
    const linked = heroByEventId.get(ev.id);
    return {
      ...ev,
      inHero: Boolean(linked && linked.active),
      heroSlideId: linked ? linked.id : null,
    };
  });

  if (category && category !== "All Events") {
    return enriched.filter((e) => e.category === category);
  }
  return enriched;
}

export async function createPastEvent(event) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("past_events").insertOne({ ...event });
    return event;
  }
  const db = await readFileStore();
  db.pastEvents.unshift(event);
  await writeFileStore(db);
  return event;
}

export async function updatePastEvent(id, patch) {
  const now = new Date().toISOString();
  const updateFields = { updatedAt: now };
  for (const key of [
    "title",
    "category",
    "date",
    "venue",
    "guests",
    "story",
    "highlights",
    "coverImage",
    "snapshots",
  ]) {
    if (patch[key] !== undefined) updateFields[key] = patch[key];
  }

  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("past_events")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.pastEvents.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  db.pastEvents[idx] = { ...db.pastEvents[idx], ...updateFields };
  await writeFileStore(db);
  return db.pastEvents[idx];
}

export async function deletePastEvent(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("hero_slides").deleteMany({ sourceEventId: id });
    const res = await mongo.collection("past_events").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.pastEvents.length;
  db.pastEvents = db.pastEvents.filter((e) => e.id !== id);
  db.heroSlides = db.heroSlides.filter((s) => s.sourceEventId !== id);
  if (db.pastEvents.length === before) return false;
  await writeFileStore(db);
  return true;
}

export async function promoteEventToHero(eventId) {
  const events = await listPastEvents();
  const event = events.find((e) => e.id === eventId);
  if (!event) return null;

  const existingSlides = await listHeroSlides({ activeOnly: false });
  const existing = existingSlides.find((s) => s.sourceEventId === eventId);

  if (existing) {
    return updateHeroSlide(existing.id, {
      badgeLabel: "Past Highlight",
      badgeText: `${event.category}${event.date ? ` • ${event.date}` : ""}`,
      headline: event.title,
      description: event.story,
      ctaLabel: "View Event Album",
      ctaHref: "#past-events",
      title: event.title.length > 22 ? `${event.title.slice(0, 20).trim()}…` : event.title,
      subtitle: `${event.venue || event.category}${event.guests ? ` • ${event.guests}` : ""}`,
      image: event.coverImage,
      active: true,
    });
  }

  const now = new Date().toISOString();
  const newSlide = {
    id: `hero-ev-${crypto.randomUUID().slice(0, 8)}`,
    badgeLabel: "Past Highlight",
    badgeText: `${event.category}${event.date ? ` • ${event.date}` : ""}`,
    headline: event.title,
    description: event.story,
    ctaLabel: "View Event Album",
    ctaHref: "#past-events",
    title: event.title.length > 22 ? `${event.title.slice(0, 20).trim()}…` : event.title,
    subtitle: `${event.venue || event.category}${event.guests ? ` • ${event.guests}` : ""}`,
    image: event.coverImage,
    sortOrder: 0,
    active: true,
    sourceEventId: event.id,
    createdAt: now,
    updatedAt: now,
  };

  const created = await createHeroSlide(newSlide);
  const refreshed = await listHeroSlides({ activeOnly: false });
  const orderedIds = [
    created.id,
    ...refreshed.filter((s) => s.id !== created.id).map((s) => s.id),
  ];
  await reorderHeroSlides(orderedIds);
  return { ...created, sortOrder: 1 };
}

export async function removeEventFromHero(eventId) {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("hero_slides").deleteMany({ sourceEventId: eventId });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.heroSlides.length;
  db.heroSlides = db.heroSlides.filter((s) => s.sourceEventId !== eventId);
  if (db.heroSlides.length === before) return false;
  await writeFileStore(db);
  return true;
}

// ---------- Service Themes (Categories) ----------
export async function listServiceThemes({ activeOnly = false } = {}) {
  const mongo = await getMongoDb();
  const themes = mongo
    ? (
        await mongo
          .collection("service_themes")
          .find(activeOnly ? { active: { $ne: false } } : {})
          .sort({ sortOrder: 1, createdAt: 1 })
          .toArray()
      ).map(stripMongoId)
    : (await readFileStore()).serviceThemes
        .filter((t) => (!activeOnly ? true : t.active !== false))
        .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));

  const services = await listServices({ activeOnly: false });
  return themes.map((t) => {
    const linked = services.filter((s) => (s.themeId || s.categoryId) === t.id && s.active !== false);
    const majorCount = linked.filter((s) => s.groupType === "major").length;
    const addCount = linked.filter((s) => s.groupType === "additional").length;
    const badge =
      majorCount > 0 && addCount > 0
        ? `${linked.length} Services`
        : addCount > 0
        ? `${addCount} Additional Service${addCount === 1 ? "" : "s"}`
        : `${majorCount} Major Service${majorCount === 1 ? "" : "s"}`;
    return { ...t, count: linked.length, majorCount, additionalCount: addCount, badge };
  });
}

export async function createServiceTheme(theme) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("service_themes").insertOne({ ...theme });
    return theme;
  }
  const db = await readFileStore();
  db.serviceThemes.push(theme);
  await writeFileStore(db);
  return theme;
}

export async function updateServiceTheme(id, patch) {
  const now = new Date().toISOString();
  const updateFields = { updatedAt: now };
  for (const key of ["title", "tagline", "image", "iconKey", "sortOrder", "active"]) {
    if (patch[key] !== undefined) {
      updateFields[key] =
        key === "sortOrder"
          ? Number(patch[key])
          : key === "active"
          ? Boolean(patch[key])
          : patch[key];
    }
  }
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("service_themes")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.serviceThemes.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  db.serviceThemes[idx] = { ...db.serviceThemes[idx], ...updateFields };
  await writeFileStore(db);
  return db.serviceThemes[idx];
}

export async function deleteServiceTheme(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("services").deleteMany({ themeId: id });
    const res = await mongo.collection("service_themes").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.serviceThemes.length;
  db.serviceThemes = db.serviceThemes.filter((t) => t.id !== id);
  db.services = db.services.filter((s) => (s.themeId || s.categoryId) !== id);
  if (db.serviceThemes.length === before) return false;
  await writeFileStore(db);
  return true;
}

// ---------- Services (Major & Additional) ----------
export async function listServices({ activeOnly = false, themeId = "", groupType = "", q = "" } = {}) {
  const mongo = await getMongoDb();
  let items = mongo
    ? (
        await mongo
          .collection("services")
          .find(activeOnly ? { active: { $ne: false } } : {})
          .sort({ sortOrder: 1, createdAt: 1 })
          .toArray()
      ).map(stripMongoId)
    : (await readFileStore()).services
        .filter((s) => (!activeOnly ? true : s.active !== false))
        .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));

  if (themeId) {
    items = items.filter((s) => (s.themeId || s.categoryId) === themeId);
  }
  if (groupType === "major" || groupType === "additional") {
    items = items.filter((s) => s.groupType === groupType);
  }
  if (q) {
    const lower = q.toLowerCase();
    items = items.filter(
      (s) =>
        (s.title || "").toLowerCase().includes(lower) ||
        (s.detail || "").toLowerCase().includes(lower)
    );
  }
  return items;
}

export async function createService(service) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("services").insertOne({ ...service });
    return service;
  }
  const db = await readFileStore();
  db.services.push(service);
  await writeFileStore(db);
  return service;
}

export async function updateService(id, patch) {
  const now = new Date().toISOString();
  const updateFields = { updatedAt: now };
  for (const key of [
    "themeId",
    "categoryId",
    "groupType",
    "icon",
    "code",
    "title",
    "detail",
    "highlights",
    "features",
    "capacity",
    "category",
    "image",
    "sortOrder",
    "active",
  ]) {
    if (patch[key] !== undefined) {
      updateFields[key] =
        key === "sortOrder"
          ? Number(patch[key])
          : key === "active"
          ? Boolean(patch[key])
          : patch[key];
    }
  }
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("services")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  db.services[idx] = { ...db.services[idx], ...updateFields };
  await writeFileStore(db);
  return db.services[idx];
}

export async function deleteService(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("services").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.services.length;
  db.services = db.services.filter((s) => s.id !== id);
  if (db.services.length === before) return false;
  await writeFileStore(db);
  return true;
}

// ---------- Spaces Inside Resort ----------
export async function listSpaces({ activeOnly = false } = {}) {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo
      .collection("spaces")
      .find(activeOnly ? { active: { $ne: false } } : {})
      .sort({ sortOrder: 1, createdAt: 1 })
      .toArray();
    return docs.map(stripMongoId);
  }
  const db = await readFileStore();
  return [...db.spaces]
    .filter((s) => (!activeOnly ? true : s.active !== false))
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
}

export async function createSpace(space) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("spaces").insertOne({ ...space });
    return space;
  }
  const db = await readFileStore();
  db.spaces.push(space);
  await writeFileStore(db);
  return space;
}

export async function updateSpace(id, patch) {
  const now = new Date().toISOString();
  const updateFields = { updatedAt: now };
  for (const key of [
    "label",
    "anchor",
    "eyebrow",
    "title",
    "description",
    "image",
    "stats",
    "perks",
    "ctaLabel",
    "sortOrder",
    "active",
  ]) {
    if (patch[key] !== undefined) {
      updateFields[key] =
        key === "sortOrder"
          ? Number(patch[key])
          : key === "active"
          ? Boolean(patch[key])
          : patch[key];
    }
  }
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("spaces")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.spaces.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  db.spaces[idx] = { ...db.spaces[idx], ...updateFields };
  await writeFileStore(db);
  return db.spaces[idx];
}

export async function reorderSpaces(orderedIds) {
  const now = new Date().toISOString();
  const mongo = await getMongoDb();
  if (mongo) {
    const ops = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { id },
        update: { $set: { sortOrder: idx + 1, updatedAt: now } },
      },
    }));
    if (ops.length > 0) await mongo.collection("spaces").bulkWrite(ops);
    return listSpaces({ activeOnly: false });
  }
  const idToOrder = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  const db = await readFileStore();
  db.spaces = db.spaces.map((s) =>
    idToOrder.has(s.id) ? { ...s, sortOrder: idToOrder.get(s.id), updatedAt: now } : s
  );
  await writeFileStore(db);
  return listSpaces({ activeOnly: false });
}

export async function deleteSpace(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("spaces").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.spaces.length;
  db.spaces = db.spaces.filter((s) => s.id !== id);
  if (db.spaces.length === before) return false;
  await writeFileStore(db);
  return true;
}

// ---------- Packages ----------
export async function listPackages({ activeOnly = false } = {}) {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo
      .collection("packages")
      .find(activeOnly ? { active: { $ne: false } } : {})
      .sort({ sortOrder: 1, createdAt: 1 })
      .toArray();
    return docs.map(stripMongoId);
  }
  const db = await readFileStore();
  return [...db.packages]
    .filter((p) => (!activeOnly ? true : p.active !== false))
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
}

export async function createPackage(pkg) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("packages").insertOne({ ...pkg });
    return pkg;
  }
  const db = await readFileStore();
  db.packages.push(pkg);
  await writeFileStore(db);
  return pkg;
}

export async function updatePackage(id, patch) {
  const now = new Date().toISOString();
  const updateFields = { updatedAt: now };
  for (const key of [
    "badge",
    "featured",
    "icon",
    "name",
    "subtitle",
    "idealFor",
    "highlights",
    "sortOrder",
    "active",
  ]) {
    if (patch[key] !== undefined) {
      updateFields[key] =
        key === "sortOrder"
          ? Number(patch[key])
          : key === "featured" || key === "active"
          ? Boolean(patch[key])
          : patch[key];
    }
  }
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("packages")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  const idx = db.packages.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.packages[idx] = { ...db.packages[idx], ...updateFields };
  await writeFileStore(db);
  return db.packages[idx];
}

export async function reorderPackages(orderedIds) {
  const now = new Date().toISOString();
  const mongo = await getMongoDb();
  if (mongo) {
    const ops = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { id },
        update: { $set: { sortOrder: idx + 1, updatedAt: now } },
      },
    }));
    if (ops.length > 0) await mongo.collection("packages").bulkWrite(ops);
    return listPackages({ activeOnly: false });
  }
  const idToOrder = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  const db = await readFileStore();
  db.packages = db.packages.map((p) =>
    idToOrder.has(p.id) ? { ...p, sortOrder: idToOrder.get(p.id), updatedAt: now } : p
  );
  await writeFileStore(db);
  return listPackages({ activeOnly: false });
}

export async function deletePackage(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("packages").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.packages.length;
  db.packages = db.packages.filter((p) => p.id !== id);
  if (db.packages.length === before) return false;
  await writeFileStore(db);
  return true;
}

// ---------- Admin Users & Security Settings ----------
function safeAdmin(doc) {
  if (!doc) return null;
  const clean = stripMongoId(doc);
  const { passwordHash: _passwordHash, ...pub } = clean;
  return pub;
}

export async function findAdminByEmail(email) {
  const norm = String(email || "").trim().toLowerCase();
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo.collection("admins").findOne({ email: norm });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  return db.admins.find((a) => a.email === norm) || null;
}

export async function findAdminById(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo.collection("admins").findOne({ id });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  return db.admins.find((a) => a.id === id) || null;
}

export async function listAdmins() {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo
      .collection("admins")
      .find({})
      .sort({ createdAt: 1 })
      .toArray();
    return docs.map(safeAdmin);
  }
  const db = await readFileStore();
  return db.admins.map(safeAdmin);
}

export async function createAdmin(admin) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("admins").insertOne({ ...admin });
    return safeAdmin(admin);
  }
  const db = await readFileStore();
  db.admins.push(admin);
  await writeFileStore(db);
  return safeAdmin(admin);
}

export async function updateAdmin(id, patch) {
  const updateFields = {};
  if (patch.passwordHash !== undefined) updateFields.passwordHash = patch.passwordHash;
  if (patch.lastLoginAt !== undefined) updateFields.lastLoginAt = patch.lastLoginAt;
  if (patch.name !== undefined) updateFields.name = patch.name;

  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection("admins")
      .findOneAndUpdate({ id }, { $set: updateFields }, { returnDocument: "after" });
    return safeAdmin(doc);
  }
  const db = await readFileStore();
  const idx = db.admins.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  db.admins[idx] = { ...db.admins[idx], ...updateFields };
  await writeFileStore(db);
  return safeAdmin(db.admins[idx]);
}

export async function deleteAdmin(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("admins").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = await readFileStore();
  const before = db.admins.length;
  db.admins = db.admins.filter((a) => a.id !== id);
  if (db.admins.length === before) return false;
  await writeFileStore(db);
  return true;
}

export async function getSetting(key) {
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo.collection("settings").findOne({ key });
    return stripMongoId(doc);
  }
  const db = await readFileStore();
  return db.settings.find((s) => s.key === key) || null;
}

export async function setSetting(key, valueObj) {
  const now = new Date().toISOString();
  const doc = { key, ...valueObj, updatedAt: now };
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo
      .collection("settings")
      .updateOne({ key }, { $set: doc }, { upsert: true });
    return doc;
  }
  const db = await readFileStore();
  const idx = db.settings.findIndex((s) => s.key === key);
  if (idx === -1) db.settings.push(doc);
  else db.settings[idx] = doc;
  await writeFileStore(db);
  return doc;
}
