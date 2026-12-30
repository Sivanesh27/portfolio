# 4 · Setup guide: building it all from zero

[← Architecture](03-architecture.md) · [README](../README.md) · Next: [Domain and email →](05-domain-and-email.md)

These are the steps used to set the site up. Follow them in order to rebuild everything, for example on new accounts.

```mermaid
flowchart TD
  A[1 GitHub repo] --> B[2 MongoDB Atlas<br/>get MONGODB_URI]
  B --> C[3 Render backend<br/>add env vars]
  C --> D[4 Vercel website<br/>NEXT_PUBLIC_API_URL = Render URL]
  D --> E[5 Hostinger DNS<br/>A + CNAME to Vercel]
  E --> F[6 UptimeRobot<br/>ping /health]
  C --> G[7 Groq / Gemini keys]
  E --> H[8 Email: ImprovMX + Resend + Gmail]
  F --> I[9 Log in to /admin]
  G --> I
  H --> I
  I --> J[10 Search Console + sitemap]
```


## Step 1 · GitHub
1. The code is at **github.com/Sivanesh27/portfolio** (main) and mirrored to **github.com/sivaneshakumar2710/portfolio**.
2. Pushing to the `main` branch triggers automatic deploys on both Vercel and Render.

## Step 2 · MongoDB Atlas (database)
1. cloud.mongodb.com → **Create** → choose **M0 Free**, any nearby region (e.g. Mumbai).
2. **Database Access** → Add user → username + strong password (read/write).
3. **Network Access** → Add IP → `0.0.0.0/0`. Render's free servers have changing IPs, so access is protected by the password instead.
4. **Database → Connect → Drivers** → copy the URI. Insert `portfolio` before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority`

## Step 3 · Render (backend)
1. dashboard.render.com → **New → Web Service** → connect GitHub → pick the `portfolio` repo.
2. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Instance type:** Free
3. **Environment:** add every backend key from [Environment variables](02-environment-variables.md).
4. **Create**. When it's live, open `https://<name>.onrender.com/health`. It should show `{"ok":true,"db":true,...}`.
5. On first start the database is filled from `backend/src/seed-data.js`.

## Step 4 · Vercel (website)
1. vercel.com → **Add New → Project** → import the `portfolio` repo.
2. Framework: **Next.js** (detected). Root directory: repo root. Leave build settings as default.
3. **Environment Variables:** `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ID`. Don't tick "Sensitive".
4. **Deploy**.
5. **Settings → Domains** → add `sivaneshakumar.in` and `www.sivaneshakumar.in`. Make `www` the primary domain; the bare domain redirects to it.

## Step 5 · Connect the domain (Hostinger)
1. hpanel.hostinger.com → **Domains** → sivaneshakumar.in → **Manage** → **DNS / Nameservers** → **DNS records**.
2. Add the records Vercel shows: `A @ 216.198.79.1` and `CNAME www → <id>.vercel-dns-017.com`.
3. Back on Render, check `CORS_ORIGINS` includes both domain addresses.

## Step 6 · UptimeRobot (keep the backend awake)
1. uptimerobot.com → **Add New Monitor** → type **HTTP(s)**.
2. URL: `https://portfolio-5zv7.onrender.com/health`, interval: **5 minutes**.

## Step 7 · AI keys
1. console.groq.com → **API Keys → Create** → put it in Render as `GROQ_API_KEY`.
2. Optional: aistudio.google.com → **Get API key** → put it in Render as `GEMINI_API_KEY`.

## Step 8 · Email
Follow [Domain and email](05-domain-and-email.md): ImprovMX for receiving, Resend for sending, Gmail "send as".

## Step 9 · First login
1. Open `https://www.sivaneshakumar.in/admin` and log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
2. Update your profile, photo, projects and resume. See [Admin guide](06-admin-guide.md).

## Step 10 · Search engines
1. Google Search Console → add `sivaneshakumar.in` (verified by the TXT record in Hostinger).
2. Submit the sitemap: `https://www.sivaneshakumar.in/sitemap.xml`.
