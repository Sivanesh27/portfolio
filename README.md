<div align="center">

# ✦ K S Sivaneshakumar · Portfolio

**A personal portfolio with a built-in admin panel, blog and AI chatbot.**
Edit everything from the browser: no code changes, no redeploys.

[![Next.js](https://img.shields.io/badge/Next.js-14-000?logo=nextdotjs)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=000)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=fff)](https://tailwindcss.com)
[![Express](https://img.shields.io/badge/Express-4-444?logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=fff)](https://www.mongodb.com/atlas)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-000?logo=vercel)](https://vercel.com)
[![Render](https://img.shields.io/badge/API-Render-46E3B7?logo=render&logoColor=000)](https://render.com)

**[🌐 Live site](https://sivaneshakumar.vercel.app)**

</div>

---

## ✨ Features

| | |
|---|---|
| 🎨 **Polished UI** | Light glass theme, tilt cards, cursor glow, scroll progress, typewriter hero and count-up stats (built with Framer Motion) |
| 🛠️ **Admin panel** (`/admin`) | Edit your profile, projects, experience, research, skills, education, stats, awards, leadership and books. Changes go live as soon as you save |
| 🖼️ **Image uploads** | Projects and awards take photo galleries with a lightbox. Images are compressed to WebP in the browser before upload |
| ✍️ **Blog with a Word-style editor** | Headings, colours, lists, tables, quotes, code blocks and links. Paste or drag in images and diagrams, wrap text around them, resize, add captions |
| 📰 **Blog pages** | Featured posts on the home page, a `/blog` page of tiles with tag filters and search, and full articles at `/blog/<slug>` |
| 📄 **Resume** | Generated from your portfolio data automatically, or edited in the browser like a document, or uploaded as a PDF |
| 🤖 **AI chatbot** | Answers questions about you from your own portfolio data. Uses Groq, Cerebras, Gemini or any OpenAI-compatible API, falling back to the next one when one is rate-limited |
| 🪶 **Uses little storage** | Blog posts have their own collection, files go in GridFS, and files nothing uses any more are deleted automatically |
| 📱 **Responsive** | Mobile menu, bottom-sheet popups, touch-friendly admin panel |

---

## 🏗️ Architecture

```
┌──────────────────────┐        HTTPS / JSON         ┌───────────────────────┐
│  Next.js (Vercel)    │  ─────────────────────────▶ │  Express API (Render) │
│  • Portfolio  /      │                              │  • Content + auth     │
│  • Blog       /blog  │  ◀───────────────────────── │  • Blog CRUD          │
│  • Admin      /admin │        images, PDFs         │  • File uploads       │
│  • Resume     /resume│                              │  • AI chat            │
└──────────────────────┘                              └──────────┬────────────┘
                                                                 │
                                                      ┌──────────▼────────────┐
                                                      │   MongoDB Atlas       │
                                                      │  contents · blogs ·   │
                                                      │  files (GridFS)       │
                                                      └───────────────────────┘
```

The site renders straight away from built-in seed data (or a local cache) and then swaps in live data from the API. Visitors therefore see content even while the free Render instance is waking up.

---

## 📁 Project structure

```
.
├── app/
│   ├── page.js               # Home: hero, about, experience, projects, research, skills, awards, blog, contact
│   ├── blog/page.js          # All posts (tiles, tags, search)
│   ├── blog/[slug]/page.js   # Full article
│   ├── admin/page.js         # Admin dashboard
│   ├── resume/page.js        # Printable resume
│   └── globals.css           # Theme, blog typography, resume styles
├── components/
│   ├── site/                 # Navbar, Hero, Projects, Sections, BlogSection, ChatWidget, effects
│   ├── blog/BlogCard.jsx     # Blog tile
│   ├── admin/                # schema.js (editable fields), fields.jsx, BlogEditor.jsx, ResumeEditor.jsx
│   └── ui/                   # shadcn/ui primitives
├── lib/                      # api.js, blog.js, theme.js
└── backend/
    └── src/
        ├── server.js         # Express API
        ├── chat.js           # LLM chatbot
        └── seed-data.js      # Starter content
```

---

## 🚀 Getting started

### Prerequisites
- Node.js **18.18+**
- A free **MongoDB Atlas** cluster

### 1. API

```bash
cd backend
npm install
cp .env.example .env      # then fill in the values
npm run dev               # http://localhost:10000
```

### 2. Frontend

```bash
# from the repo root
npm install               # or: yarn
cp .env.example .env.local
# set NEXT_PUBLIC_API_URL=http://localhost:10000
npm run dev               # http://localhost:3000
```

Open **http://localhost:3000/admin** and sign in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

---

## 🔐 Environment variables

### Frontend (`.env.local` / Vercel)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL of the Express API |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (used for SEO and Open Graph) |

### Backend (`backend/.env` / Render)

| Variable | Required | Description |
|---|:-:|---|
| `MONGODB_URI` | ✅ | Atlas connection string, including the database name |
| `ADMIN_USERNAME` | | Admin login (default `admin`) |
| `ADMIN_PASSWORD` | ✅ | Admin password: make it long |
| `JWT_SECRET` | ✅ | Long random string used to sign login tokens |
| `CORS_ORIGINS` | | Comma-separated list of sites allowed to call the API |
| `GROQ_API_KEY` / `CEREBRAS_API_KEY` / `GEMINI_API_KEY` | | Chatbot providers: set at least one |
| `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODELS` | | Any OpenAI-compatible endpoint |
| `CHAT_RATE_PER_MIN` | | Chat messages allowed per visitor per minute (default 20) |

> Never commit `.env` files. Only the `.env.example` files belong in git.

---

## ✍️ Writing a blog post

1. Go to **`/admin` → Blog → Write a new post**.
2. Type a title and start writing. Use the toolbar for headings, formatting, lists, tables, quotes and code.
3. **Add images:** use the 🖼️ button, paste with Ctrl+V, or drag files onto the page.
4. **Click an image** to align it (wrap left / centre / wrap right), set its size (S / M / L / Full), move it, add a caption, use it as the cover, or delete it.
5. Open **Post settings** to add a summary, tags, publish date, cover image and accent colour. Switch on **Featured** to show the post on the home page.
6. Click **Preview**, then **Publish** (or **Save draft**). `Ctrl+S` also saves.

---

## 🌐 API reference

| Method | Endpoint | Auth | Description |
|---|---|:-:|---|
| `GET` | `/api/portfolio` | | All portfolio sections |
| `PUT` | `/api/content/:section` | 🔒 | Update one section |
| `POST` | `/api/content/:section/reset` | 🔒 | Reset a section (or `all`) to the starter content |
| `POST` | `/api/auth/login` | | Get a JWT (rate-limited) |
| `POST` | `/api/files` | 🔒 | Upload an image or PDF (10 MB max) |
| `GET` | `/api/files/:id` | | Serve a stored file (cached) |
| `GET` | `/api/blogs` | | Published posts, without body text |
| `GET` | `/api/blogs/:slug` | | One full post |
| `POST` / `PUT` / `DELETE` | `/api/blogs[/:id]` | 🔒 | Create / update / delete a post |
| `PUT` | `/api/resume` | 🔒 | Save the resume mode or the edited document |
| `POST` / `DELETE` | `/api/resume/pdf` | 🔒 | Upload / remove the resume PDF |
| `GET` | `/api/resume/download` | | Download the resume PDF |
| `POST` | `/api/chat` | | Ask the AI assistant |
| `GET` | `/health` | | Health check (for uptime monitors) |

---

## ☁️ Deployment

**Frontend → Vercel**
1. Import the repo into Vercel. The framework (Next.js) is detected automatically.
2. Add `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL`.

**API → Render**
1. Create a **Web Service** with root directory `backend`, build command `npm install` and start command `npm start`.
2. Add the backend environment variables. Include your Vercel URL in `CORS_ORIGINS`.
3. *(Optional)* Point UptimeRobot at `/health` so the free instance stays awake.

Pushing to `main` redeploys both.

---

## 🔒 Security notes

- The admin login is rate-limited and compares passwords in constant time. Tokens are JWTs that expire after 12 hours.
- Blog HTML is cleaned on the server: scripts, iframes, `on*` handlers, `javascript:` links and base64 blobs are removed.
- Uploads accept only images and PDFs, up to 10 MB.
- `/admin` is served with `X-Frame-Options: DENY` and `noindex`.

---

<div align="center">

Built by **K S Sivaneshakumar**

⭐ Star the repo if you like it!

</div>
