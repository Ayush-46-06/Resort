# Deploying Kalash Vatika Resort (Frontend + Backend) to Vercel

Everything lives in **one single Vercel project**:
- **Frontend**: React 19 + Vite + Tailwind CSS v4 → built into `dist/`
- **Backend**: 2 Vercel Node.js Serverless Function routers (`api/index.js` and `api/admin.js`, dispatching all 23 route handlers from `api/_routes/` via `vercel.json` rewrites) — stays well within the **Vercel Hobby plan's 12-function limit (2 / 12)**.

## 1. API Endpoints Auto-Deployed by Vercel

| Route | Purpose |
|---|---|
| `GET /api/health` | Health check, MongoDB connection status & counts |
| `GET /api/catalog` | Live themes, 17+ major services, 8+ additional services, spaces, packages & FAQs |
| `GET /api/hero` | Live active Hero slides |
| `GET /api/events` | Live past events archive (`inHero` flag) |
| `POST /api/availability` | Live date overlap check against confirmed bookings |
| `POST /api/bookings` | Saves booking (`KVR-...`) to MongoDB + dual Brevo emails |
| `POST /api/quotes` | Saves custom quote (`KVQ-...`) to MongoDB + dual Brevo emails |
| `POST /api/inquiries` | Saves contact inquiry (`KVI-...`) to MongoDB + dual Brevo emails |
| `GET / POST /api/testimonials` | Approved reviews & new guest review submissions |
| `POST /api/admin/register` | Secret-Key-protected Admin registration (issues HS256 JWT) |
| `POST /api/admin/login` / `logout` | Email + Password JWT login / logout |
| `GET / PATCH / DELETE /api/admin/security` | Change Registration Secret Key, password, manage admins |
| `GET /api/admin/overview` | Protected dashboard KPIs & records |
| `GET / POST / PATCH / DELETE /api/admin/hero` | Hero Slides CMS + reorder + promote/demote past events |
| `GET / POST / PATCH / DELETE /api/admin/events` | Past Events CMS + `sendToHero` |
| `GET / POST / PATCH / DELETE /api/admin/services` | Themes, Major & Additional Services CMS |
| `GET / POST / PATCH / DELETE /api/admin/spaces` | Spaces Inside Resort CMS + reorder |
| `GET / POST / PATCH / DELETE /api/admin/packages` | Packages CMS + reorder |
| `PATCH / DELETE /api/admin/bookings` | Update status / delete bookings, quotes & inquiries |
| `PATCH / DELETE /api/admin/reviews` | Approve / hide / delete guest reviews |
| `POST /api/admin/send-email` | Send direct royal HTML email reply to any guest via Brevo |
| `GET /api/admin/imagekit-auth` | Signed upload tokens for direct browser → ImageKit uploads |

## 2. Step-by-Step Vercel Deployment

1. **Push your code to GitHub** (`.env` and `.data/` are already gitignored).
2. **Go to [vercel.com/new](https://vercel.com/new)** and import your repository.
   - Framework Preset: **Vite** (auto-detected from `vercel.json`)
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Add Environment Variables** *(Project → Settings → Environment Variables)*:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `MONGODB_DB` — `kalash_vatika`
   - `IMAGEKIT_PUBLIC_KEY` — ImageKit public key
   - `IMAGEKIT_PRIVATE_KEY` — ImageKit private key
   - `IMAGEKIT_URL_ENDPOINT` — `https://ik.imagekit.io/your_id`
   - `BREVO_API_KEY` — Brevo transactional email API key
   - `BREVO_SENDER_EMAIL` — verified sender email in Brevo
   - `BREVO_SENDER_NAME` — `Kalash Vatika Resort`
   - `ADMIN_NOTIFICATION_EMAIL` — email that receives all booking/inquiry/quote alerts
   - `ADMIN_PASSWORD` — fallback initial registration secret key
   - `ADMIN_REGISTER_SECRET` *(optional)* — initial registration secret key before you change it in Admin → Security
   - `SESSION_SECRET` — strong random 64-char hex string for signing JWTs:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
4. **MongoDB Atlas Network Access**: Make sure **`0.0.0.0/0`** (*Allow Access from Anywhere*) is enabled in **Atlas → Network Access**, because Vercel serverless functions use dynamic IPs.
5. **Click Deploy!**
   - Verify live backend: `https://your-site.vercel.app/api/health` → should show `"mode": "mongodb"`
   - Open Admin Portal: `https://your-site.vercel.app/admin` → register your admin account with the Secret Key, then rotate it inside **`🔐 Security`**.

## 3. Alternative: Deploy Directly via CLI

```bash
npm i -g vercel
vercel --prod
```

*(Note: your database is already seeded with all 15 ImageKit images, 6 themes, 25 services, 6 spaces, 3 packages, 5 hero slides, 7 past events, and 6 reviews. To re-seed anytime, run `npm run seed`.)*
