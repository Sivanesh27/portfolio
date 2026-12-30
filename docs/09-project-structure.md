# 9 · Project structure

[← API reference](08-api-reference.md) · [README](../README.md) · Next: [Local development →](10-local-development.md)


```mermaid
flowchart LR
  R[repo root] --> FE["app/ + components/ + lib/<br/>Website - Vercel"]
  R --> BE["backend/<br/>API - Render"]
  R --> DOC["docs/<br/>Documentation"]
  FE -->|imports ats.js| BE
```

```
portfolio/
├── app/                      Next.js pages (App Router)
│   ├── layout.js             <head>, fonts, theme script, analytics, skip link
│   ├── page.js               Home page
│   ├── globals.css           Tailwind + animations + dark-mode layer
│   ├── admin/                /admin panel (always light theme)
│   ├── blog/                 /blog and /blog/[slug]
│   ├── projects/[slug]/      Case-study pages
│   ├── resume/               /resume printable resume
│   ├── og/route.js           Generated share images
│   ├── rss.xml/route.js      RSS feed
│   ├── sitemap.js, robots.js SEO
├── components/
│   ├── site/                 Home sections, navbar, chat, contact, search, theme
│   ├── admin/                Admin tabs, fields, photo editor, stats, tailor
│   ├── blog/                 Blog cards, index, article view
│   ├── projects/             Case-study view
│   ├── resume/               Resume document + page
│   └── ui/                   Generic UI building blocks (shadcn/Radix)
├── lib/                      API client, site config, theme colours, tracking, helpers
├── public/                   favicon.svg, profile.jpeg
├── backend/                  ── deployed separately on Render ──
│   ├── src/server.js         Express app: routes, models, email, stats
│   ├── src/chat.js           Chatbot: search + Groq/Gemini
│   ├── src/tailor.js         Resume tailoring
│   ├── src/ats.js            ATS keyword scoring (shared with the frontend)
│   ├── src/seed-data.js      Starting/fallback content
│   └── .env.example          Backend key template
├── docs/                     This documentation
├── blog-drafts/              Local only, git-ignored
├── .env.example              Frontend key template
└── README.md
```
