<div align="center">

# ✦ K S Sivaneshakumar · Portfolio

**A personal portfolio with an admin panel, blog, AI chatbot, case studies and a stats dashboard.**
Edit everything from the browser: no code changes, no redeploys, and it runs on free services.

[![Live site](https://img.shields.io/badge/Live-sivaneshakumar.in-4F46E5?style=for-the-badge)](https://www.sivaneshakumar.in)

[![Next.js](https://img.shields.io/badge/Next.js-14-000?logo=nextdotjs)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=000)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=fff)](https://tailwindcss.com)
[![Express](https://img.shields.io/badge/Express-4-444?logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=fff)](https://www.mongodb.com/atlas)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-000?logo=vercel)](https://vercel.com)
[![Render](https://img.shields.io/badge/API-Render-46E3B7?logo=render&logoColor=000)](https://render.com)
[![Version](https://img.shields.io/badge/version-3.3-7C3AED)](CHANGELOG.md)

<img src="docs/images/home-light.jpg" alt="Home page, light theme" width="900">

</div>

---

## 📸 Screenshots

| Dark mode | Blog |
|---|---|
| <img src="docs/images/home-dark.jpg" alt="Home page in dark mode"> | <img src="docs/images/blog.jpg" alt="Blog page"> |

| Mobile | Generated share card |
|---|---|
| <img src="docs/images/mobile.jpg" alt="Mobile view" width="260"> | <img src="docs/images/share-card.jpg" alt="Share card generated for links"> |

---

## ✨ Features

| | |
|---|---|
| 🛠️ **Admin panel** (`/admin`) | Edit profile, projects, experience, research, skills, education, awards, blog and resume. Live in seconds |
| 🖼️ **Photo editor** | Crop, zoom, rotate, straighten and colour-adjust, then preview and approve before upload |
| 🤖 **AI chatbot** | Answers questions about you from your own data. Groq → Gemini → built-in search fallback, streaming replies |
| 📂 **Case studies** | A page per project: problem, approach, results, improvements, gallery, demo video (all optional) |
| ✍️ **Blog** | Word-style editor, tags, search, featured posts, RSS feed, auto share images |
| ✉️ **Contact form** | Saved to the admin inbox, emailed to you, with a confirmation email to the visitor from `hello@sivaneshakumar.in` |
| 📊 **Stats dashboard** | Visitors, top projects, referrers, devices, chatbot questions, messages over time. No cookies |
| 🎯 **Resume tailor** | Paste a job description (text/PDF/Word/image) → tailored resume with ATS score → PDF/Word. Nothing stored |
| 🌗 **Dark mode** and ⌨️ **Ctrl+K search** | Instant theme with no flash; keyboard command palette |
| ⚡ **Fast and accessible** | Lighthouse: accessibility, best practices and SEO 100; performance 92–93 (mobile, local) |
| 🔎 **SEO** | Server-rendered content, sitemap, Open Graph, JSON-LD, canonical URLs |

---

## 🗺️ How it fits together

```mermaid
flowchart LR
  V([Visitor]) --> VC[Vercel · website]
  VC --> R[Render · API]
  R --> M[(MongoDB Atlas)]
  R --> G[Groq / Gemini · AI]
  R --> RS[Resend · email]
  H[Hostinger DNS] --> VC
  H --> IMX[ImprovMX] --> GM([Gmail])
  U[UptimeRobot] --> R
  GH[GitHub] -->|push = deploy| VC
  GH -->|push = deploy| R
```

| Part | Runs on | Address |
|---|---|---|
| Website (Next.js) | Vercel | https://www.sivaneshakumar.in |
| API (Express) | Render | https://portfolio-5zv7.onrender.com |
| Database + files | MongoDB Atlas | — |
| Domain + DNS | Hostinger | `sivaneshakumar.in` |
| Email | ImprovMX (in) · Resend (out) | `hello@sivaneshakumar.in` |

**Cost:** everything is free except the yearly domain renewal.

---

## 📚 Documentation

| # | Guide | What's inside |
|---|---|---|
| 1 | [Services](docs/01-services.md) | Every website used, what for, dashboards, costs |
| 2 | [Environment variables](docs/02-environment-variables.md) | Every key: where it's set, where to get it, what it does |
| 3 | [Architecture](docs/03-architecture.md) | How everything is linked, request flows, where data lives |
| 4 | [Setup guide](docs/04-setup-guide.md) | Rebuilding everything from zero, step by step |
| 5 | [Domain and email](docs/05-domain-and-email.md) | Hostinger DNS records, ImprovMX, Resend, Gmail "send as" |
| 6 | [Admin guide](docs/06-admin-guide.md) | Using every admin tab |
| 7 | [Features](docs/07-features.md) | How each feature is built, with the files involved |
| 8 | [API reference](docs/08-api-reference.md) | Every backend route |
| 9 | [Project structure](docs/09-project-structure.md) | What each folder holds |
| 10 | [Local development](docs/10-local-development.md) | Running it on your computer, deploying, rolling back |
| 11 | [Troubleshooting](docs/11-troubleshooting.md) | Common problems and fixes |
| 12 | [Costs and maintenance](docs/12-costs-and-maintenance.md) | Limits, routine checks, public vs private repo |
| — | [Changelog](CHANGELOG.md) | Version history |

---

## 🚀 Quick start

```bash
git clone https://github.com/Sivanesh27/portfolio.git && cd portfolio
cp .env.example .env.local && npm install && npm run dev          # website → :3000
cd backend && cp .env.example .env && npm install && npm run dev   # API → :10000
```

Details: [Local development](docs/10-local-development.md). Secrets never go in the repo; see [Environment variables](docs/02-environment-variables.md).

---

## 🧱 Tech stack

**Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS, Framer Motion, Radix UI, lucide-react, Tesseract.js (OCR)
**Backend:** Node 18+, Express 4, Mongoose 8 + GridFS, JWT, multer, express-rate-limit, unpdf, mammoth
**Services:** Vercel · Render · MongoDB Atlas · Groq · Gemini · Resend · ImprovMX · UptimeRobot · Hostinger

---

<div align="center">

Built and maintained by **K S Sivaneshakumar** · [sivaneshakumar.in](https://www.sivaneshakumar.in) · [hello@sivaneshakumar.in](mailto:hello@sivaneshakumar.in)

</div>
