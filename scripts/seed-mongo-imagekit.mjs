import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { MongoClient } from "mongodb";
import { DEFAULT_HERO_SLIDES } from "../src/data/heroSlides.js";
import { PAST_EVENTS } from "../src/data/pastEvents.js";
import {
  EDUCATION_SERVICES,
  MAJOR_SERVICES,
  PACKAGES,
  SERVICE_THEMES,
  TESTIMONIALS,
  VENUE_SPACES,
} from "../src/data/resortData.js";

// Load .env cleanly without external dotenv package
function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined || process.env[key] === "") {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const IK_PRIVATE = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
const IK_ENDPOINT = process.env.IMAGEKIT_URL_ENDPOINT?.trim();
const MONGODB_URI = process.env.MONGODB_URI?.trim();
const MONGODB_DB = process.env.MONGODB_DB?.trim() || "kalash_vatika";

if (!IK_PRIVATE || !IK_ENDPOINT) {
  throw new Error("Missing IMAGEKIT_PRIVATE_KEY or IMAGEKIT_URL_ENDPOINT in .env");
}
if (!MONGODB_URI) {
  throw new Error("Missing MONGODB_URI in .env");
}

async function listLocalImages(dir, baseDir) {
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listLocalImages(full, baseDir)));
    } else if (/\.(jpg|jpeg|png|webp)$/i.test(entry.name)) {
      const rel = path.relative(baseDir, full).replace(/\\/g, "/");
      results.push({ full, rel: `/images/${rel}`, folder: `/kalash-vatika/${path.dirname(rel).replace(/\\/g, "/")}`, fileName: entry.name });
    }
  }
  return results;
}

async function uploadToImageKit(item) {
  const buf = await fsp.readFile(item.full);
  const base64 = buf.toString("base64");
  const authHeader = "Basic " + Buffer.from(`${IK_PRIVATE}:`).toString("base64");

  const form = new FormData();
  form.append("file", base64);
  form.append("fileName", item.fileName);
  form.append("folder", item.folder);
  form.append("useUniqueFileName", "false");
  form.append("overwriteFile", "true");

  const resp = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: authHeader },
    body: form,
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.url) {
    throw new Error(`ImageKit upload failed for ${item.rel}: ${data.message || resp.status}`);
  }
  return data.url;
}

function mapUrl(urlMap, raw) {
  return urlMap.get(raw) || raw;
}

async function main() {
  const publicImagesDir = path.resolve(process.cwd(), "public", "images");
  const localImages = await listLocalImages(publicImagesDir, publicImagesDir);

  console.log(`\n[1/2] Uploading ${localImages.length} images to ImageKit...`);
  const urlMap = new Map();

  for (const item of localImages) {
    const cdnUrl = await uploadToImageKit(item);
    urlMap.set(item.rel, cdnUrl);
    console.log(`  ✓ ${item.rel} -> ${cdnUrl}`);
  }

  console.log(`\n[2/2] Connecting to MongoDB database "${MONGODB_DB}"...`);
  const client = new MongoClient(MONGODB_URI, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 12000,
  });

  try {
    await client.connect();
    const db = client.db(MONGODB_DB);
    const now = new Date().toISOString();

    // Ensure unique indexes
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
    ]);

    // 1. Seed Service Themes (6)
    for (let i = 0; i < SERVICE_THEMES.length; i++) {
      const t = SERVICE_THEMES[i];
      await db.collection("service_themes").updateOne(
        { id: t.id },
        {
          $set: {
            id: t.id,
            title: t.title,
            tagline: t.tagline,
            image: mapUrl(urlMap, t.image),
            iconKey: t.id,
            sortOrder: i + 1,
            active: true,
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );
    }

    // 2. Seed Major Services (17) + Additional Services (8) = 25 Services
    for (let i = 0; i < MAJOR_SERVICES.length; i++) {
      const s = MAJOR_SERVICES[i];
      await db.collection("services").updateOne(
        { id: s.id },
        {
          $set: {
            id: s.id,
            themeId: s.categoryId,
            categoryId: s.categoryId,
            groupType: "major",
            icon: s.icon,
            title: s.title,
            detail: s.detail,
            highlights: s.highlights || [],
            capacity: s.capacity || "",
            image: mapUrl(urlMap, s.image),
            category: s.categoryId,
            sortOrder: i + 1,
            active: true,
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );
    }

    for (let i = 0; i < EDUCATION_SERVICES.length; i++) {
      const s = EDUCATION_SERVICES[i];
      const fallbackImg =
        s.image ||
        (s.category === "Safety"
          ? "/images/services/safety-training.jpg"
          : s.category === "Academic"
          ? "/images/services/study-library.jpg"
          : "/images/services/seminar-hall.jpg");

      await db.collection("services").updateOne(
        { id: s.id },
        {
          $set: {
            id: s.id,
            themeId: "education",
            categoryId: "education",
            groupType: "additional",
            icon: s.icon,
            code: s.code || String(i + 1).padStart(2, "0"),
            title: s.title,
            detail: s.detail,
            highlights: s.features || [],
            features: s.features || [],
            capacity: s.category || "Additional Service",
            category: s.category || "Academic",
            image: mapUrl(urlMap, fallbackImg),
            sortOrder: i + 1,
            active: true,
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );
    }

    // 3. Seed Hero Slides (5)
    for (let i = 0; i < DEFAULT_HERO_SLIDES.length; i++) {
      const s = DEFAULT_HERO_SLIDES[i];
      await db.collection("hero_slides").updateOne(
        { id: s.id },
        {
          $set: {
            id: s.id,
            badgeLabel: s.badgeLabel,
            badgeText: s.badgeText,
            headline: s.headline,
            description: s.description,
            ctaLabel: s.ctaLabel,
            ctaHref: s.ctaHref,
            title: s.title,
            subtitle: s.subtitle,
            image: mapUrl(urlMap, s.image),
            sortOrder: s.sortOrder ?? i + 1,
            active: s.active !== false,
            sourceEventId: s.sourceEventId || null,
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );
    }

    // 4. Seed Past Events (7)
    for (let i = 0; i < PAST_EVENTS.length; i++) {
      const ev = PAST_EVENTS[i];
      const createdAt = new Date(Date.now() - i * 86_400_000 * 10).toISOString();
      await db.collection("past_events").updateOne(
        { id: ev.id },
        {
          $set: {
            id: ev.id,
            title: ev.title,
            category: ev.category,
            date: ev.date,
            venue: ev.venue,
            guests: ev.guests,
            story: ev.story,
            highlights: ev.highlights || [],
            coverImage: mapUrl(urlMap, ev.coverImage),
            snapshots: (ev.snapshots || []).map((snap) => ({
              image: mapUrl(urlMap, snap.image),
              caption: snap.caption,
            })),
            updatedAt: now,
          },
          $setOnInsert: { createdAt },
        },
        { upsert: true }
      );
    }

    // 5. Seed Testimonials (6)
    for (let i = 0; i < TESTIMONIALS.length; i++) {
      const t = TESTIMONIALS[i];
      const id = `seed-review-${i + 1}`;
      await db.collection("testimonials").updateOne(
        { id },
        {
          $set: {
            id,
            name: t.name,
            occasion: t.occasion,
            rating: t.rating,
            quote: t.quote,
            status: "approved",
          },
          $setOnInsert: {
            createdAt: new Date(Date.now() - (i + 1) * 86_400_000 * 7).toISOString(),
          },
        },
        { upsert: true }
      );
    }

    // 6. Seed Spaces Inside Resort (6)
    for (let i = 0; i < VENUE_SPACES.length; i++) {
      const v = VENUE_SPACES[i];
      await db.collection("spaces").updateOne(
        { id: v.id },
        {
          $set: {
            id: v.id,
            anchor: v.anchor || v.id,
            label: v.label,
            eyebrow: v.eyebrow || "Inside Kalash Vatika Resort",
            title: v.title,
            description: v.description,
            image: mapUrl(urlMap, v.image),
            stats: v.stats || [],
            perks: v.perks || [],
            ctaLabel: v.ctaLabel || "Book This Space",
            sortOrder: i + 1,
            active: true,
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );
    }

    // 7. Seed Packages (3)
    for (let i = 0; i < PACKAGES.length; i++) {
      const p = PACKAGES[i];
      await db.collection("packages").updateOne(
        { id: p.id },
        {
          $set: {
            id: p.id,
            badge: p.badge,
            featured: Boolean(p.featured),
            icon: p.icon,
            name: p.name,
            subtitle: p.subtitle,
            idealFor: p.idealFor,
            highlights: p.highlights || [],
            sortOrder: i + 1,
            active: true,
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );
    }

    // Summary counts
    const counts = {
      service_themes: await db.collection("service_themes").countDocuments(),
      services: await db.collection("services").countDocuments(),
      spaces: await db.collection("spaces").countDocuments(),
      packages: await db.collection("packages").countDocuments(),
      hero_slides: await db.collection("hero_slides").countDocuments(),
      past_events: await db.collection("past_events").countDocuments(),
      testimonials: await db.collection("testimonials").countDocuments(),
      bookings: await db.collection("bookings").countDocuments(),
      quotes: await db.collection("quotes").countDocuments(),
      inquiries: await db.collection("inquiries").countDocuments(),
    };

    console.log("\n=== SEED COMPLETE (MongoDB + ImageKit) ===");
    console.table(counts);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("SEED FAILED:", err);
  process.exit(1);
});
