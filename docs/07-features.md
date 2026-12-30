# 7 · Features: how each one is built

[← Admin guide](06-admin-guide.md) · [README](../README.md) · Next: [API reference →](08-api-reference.md)

| Feature | How it works | Main files |
|---|---|---|
| **Home page** | Server-rendered with live data from the API, falling back to seed data. Hero with typewriter roles, draggable dot globe behind the photo, jelly hover on the name, DNA scroll rail | `app/page.js`, `components/site/Home.jsx`, `Hero.jsx`, `Sections.jsx`, `fx.jsx`, `effects.jsx` |
| **Dark mode** | A small script in `<head>` sets `html.dark` before the first paint (no white flash). It follows the device setting until the visitor picks. A CSS layer remaps the light colours. Admin and resume pages always stay light | `app/layout.js`, `components/site/ThemeToggle.jsx`, `ForceLight.jsx`, `app/globals.css` |
| **Ctrl+K search** | Command palette for sections, projects, blog posts, resume, theme and email. Its code only downloads on first open | `components/site/SearchButton.jsx`, `CommandPalette.jsx` |
| **Projects and case studies** | Cards with a detail modal. Each project gets `/projects/<slug>` with Problem, Approach, Results, Improve, Gallery and a demo video. Empty fields fall back to the description or hide | `components/site/Projects.jsx`, `app/projects/[slug]/page.js`, `components/projects/CaseStudyView.jsx`, `lib/projects.js` |
| **Blog** | `/blog` index with tag filters and search; `/blog/<slug>` article pages; rich HTML editor in admin | `components/blog/*`, `app/blog/*`, `components/admin/BlogEditor.jsx` |
| **AI chatbot** | BM25 search over portfolio + blog, then Groq, then Gemini, then a plain-search fallback. Replies stream in with markdown. Questions are logged for Stats | `components/site/ChatWidget.jsx`, `backend/src/chat.js` |
| **Contact form** | Honeypot + timing + rate-limit spam guard. Saved to MongoDB. Resend emails you and sends the visitor a confirmation | `components/site/ContactForm.jsx`, `backend/src/server.js` (`/api/messages`) |
| **Stats dashboard** | Each page view sends a beacon after the page is idle. The backend adds to one small document per day (views, new visitors, pages, projects, referrers, devices, chats). No cookies; Do-Not-Track and bots are skipped | `lib/track.js`, `components/site/Tracker.jsx`, `components/admin/Stats.jsx`, `/api/track`, `/api/stats` |
| **Share images** | `/og?title=…&tag=…` draws a 1200×630 card on Vercel's edge. Used by blog posts and case studies without their own cover | `app/og/route.js` |
| **RSS feed** | `/rss.xml` built from the blog, refreshed hourly | `app/rss.xml/route.js` |
| **SEO** | Per-page metadata, Open Graph, JSON-LD, `sitemap.xml` with real edit dates, `robots.txt`, canonical `www` URLs | `app/layout.js`, `app/sitemap.js`, `app/robots.js` |
| **Resume** | `/resume`: printable resume built from your data in the same template, or the uploaded PDF | `components/resume/*`, `components/admin/ResumeEditor.jsx` |
| **Resume tailor** | Reads the job description (PDF via `unpdf`, Word via `mammoth`, images via Tesseract OCR in the browser). Extracts keywords, asks the AI to reorder and reword **only true content**, scores ATS before/after, editable, exports PDF/Word. Never stored | `components/admin/TailorResume.jsx`, `backend/src/tailor.js`, `backend/src/ats.js` |
| **Photo editor** | Canvas-based crop, zoom, rotate, flip, straighten and colour adjustments, then preview and approve before upload | `components/admin/ImageEditor.jsx`, `components/admin/fields.jsx` |
| **Image storage** | Browser compresses to WebP (max 1600 px), backend stores in GridFS, unused files are cleaned up | `components/admin/fields.jsx`, `backend/src/server.js` |
| **Accessibility** | Skip-to-content link, visible keyboard focus, screen-reader labels, colour contrast checked, respects "reduce motion" | `app/layout.js`, `app/globals.css` |
| **Speed** | Lighthouse (mobile, local): performance 92–93, accessibility 100, best practices 100, SEO 100. Heavy parts load lazily, the photo is optimised, animations pause off-screen | — |

## Diagrams

### Resume tailor
```mermaid
flowchart TD
  JD[Job description] --> T{Type?}
  T -- text --> K
  T -- PDF --> P[unpdf on server] --> K
  T -- Word --> M[mammoth on server] --> K
  T -- image --> O[Tesseract OCR in browser] --> K
  K[Extract keywords] --> S1[Score original resume]
  S1 --> AI[AI rewrites using only true content]
  AI --> S2[Score tailored resume]
  S2 --> E[Edit live with rescoring]
  E --> X[Download PDF / Word]
  X --> N[Nothing saved anywhere]
```

### Dark mode
```mermaid
flowchart TD
  L[Page starts loading] --> Q{Saved choice in browser?}
  Q -- yes --> U[Use it]
  Q -- no --> D{Device prefers dark?}
  D -- yes --> DK[Add html.dark]
  D -- no --> LT[Light]
  U --> R[Paint page - no flash]
  DK --> R
  LT --> R
  R --> T[Toggle button saves new choice]
```

### Stats counting
```mermaid
flowchart LR
  V[Page view] --> C{Do Not Track or /admin?}
  C -- yes --> S[Skip]
  C -- no --> I[Wait until page idle] --> B[sendBeacon /api/track]
  B --> BOT{Bot?}
  BOT -- yes --> S
  BOT -- no --> INC["Add 1 to today's document"]
  INC --> D[Admin Stats charts]
```

### Share images
```mermaid
flowchart LR
  L[Link shared on LinkedIn / WhatsApp] --> M{Page has cover image?}
  M -- yes --> C[Use cover]
  M -- no --> OG["/og?title=...&tag=..."] --> E[Drawn on Vercel edge 1200x630]
```

![Generated share card](images/share-card.jpg)
