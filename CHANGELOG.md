# Changelog

All notable changes to the portfolio. Newest first. [← README](README.md)

## v3.3 · 30 Dec 2026: Docs and email polish
- Full documentation in [`docs/`](docs) and a new README
- Contact form now sends the visitor a **confirmation email** from `hello@sivaneshakumar.in`
- Own-domain email set up: ImprovMX (receive), Resend (send), Gmail "send as"

## v3.2 · 30 Dec 2026: Photo editor, lab removed
- **Photo editor** in admin: crop (square/4:5/3:4/original), zoom, rotate, flip, straighten, brightness/contrast/saturation/warmth, then preview and approve before upload
- Removed the live ECG lab page and everything related to it

## v3.1 · 30 Dec 2026: Polish
- **Dark mode** with no flash on load; follows the device setting
- **Ctrl+K / "/" search** across sections, projects, posts and actions
- **Stats dashboard** in admin: visitors, views, top projects/pages/referrers, devices, chatbot questions, messages over time. First-party, no cookies
- **Generated share images** (`/og`) and an **RSS feed** (`/rss.xml`)
- Speed and accessibility pass: Lighthouse accessibility, best practices and SEO 100; performance 92–93 (mobile, local)
- Case-study fields (URL, video, problem, approach, results, improve) are all optional

## v3.0 · 30 Dec 2026: Case studies, contact, resume tailor
- A **case-study page** for every project (`/projects/<slug>`) with demo video embeds
- **Contact form** with email notification and admin **Messages** inbox
- **Tailor resume** (admin): job description as text/PDF/Word/image → tailored resume, ATS score, editable, PDF/Word export, nothing stored
- Interactive **dot globe** behind the photo, jelly hover on the name. The flow-field background and click sparks were tried and removed for speed

## v2.2 · 29 Dec 2026: SEO and analytics
- SEO audit, live admin data rendered on the server, Google Analytics 4
- Sitemap with real edit dates, canonical `www` domain, per-post Open Graph

## v2.1 · 10–14 Dec 2026: Blog and chatbot
- Blog with a Word-style editor, images, tags, featured posts
- Award photo galleries and in-browser image compression
- AI chatbot with streaming, markdown and blog knowledge (Groq → Gemini → search fallback)
- DNA scroll rail and page backdrop animations
- Phone number removed from the site

## v2.0 · 9 Dec 2026: The redesign
- Full redesign, with all Emergent AI artifacts removed
- **Admin panel** at `/admin` to edit everything
- Editable **resume** in the same template, or upload a PDF (the old one is deleted)
- Backend on **Render** + **MongoDB Atlas**, kept awake by UptimeRobot
- Frontend redeployed on **Vercel**; domain `sivaneshakumar.in`

## v1.0 · 7 May 2026: First version
- The original single-page portfolio
