# 3 · Architecture: how everything is linked and running

[← Environment variables](02-environment-variables.md) · [README](../README.md) · Next: [Setup guide →](04-setup-guide.md)

## The big picture

```mermaid
flowchart LR
  V([Visitor]) -->|www.sivaneshakumar.in| VC[Vercel<br/>Next.js 14 website]
  A([You in /admin]) --> VC
  VC -->|fetch JSON| R[Render<br/>Express API]
  V -.->|chat, contact form,<br/>view counts| R
  R --> M[(MongoDB Atlas<br/>content · blogs · files<br/>messages · stats)]
  R -->|AI answers| G[Groq] 
  R -.->|backup| GE[Gemini]
  R -->|emails| RS[Resend]
  RS --> IN([Your Gmail])
  RS --> VIS([Visitor's inbox])
  U[UptimeRobot] -->|/health every 5 min| R
  GH[GitHub repo] -->|push to main = auto deploy| VC
  GH -->|push to main = auto deploy| R
  H[Hostinger DNS] -->|A + CNAME| VC
  H -->|MX| IMX[ImprovMX] --> IN
```

## The two halves

| | Frontend | Backend |
|---|---|---|
| Code | repo root (`app/`, `components/`, `lib/`) | [`backend/`](../backend) |
| Tech | Next.js 14 (App Router), React 18, Tailwind CSS, Framer Motion, lucide icons | Node 18+, Express 4 (ES modules), Mongoose 8, JWT, multer |
| Hosted on | Vercel | Render (root directory `backend`, start `npm start`) |
| Address | `www.sivaneshakumar.in` | `portfolio-5zv7.onrender.com` |
| Deploys when | you push to `main` on GitHub | you push to `main` on GitHub |

## How a page loads

1. A visitor opens `www.sivaneshakumar.in`. DNS at Hostinger points to Vercel (`A @ 216.198.79.1`, `CNAME www → …vercel-dns-017.com`).
2. Vercel's server renders the page and asks the backend for `GET /api/portfolio` (all content). This server copy is refreshed every 5 minutes, so pages load fast and search engines see the real text.
3. In the browser, React loads the latest content straight from the API (so edits show at once) and takes over: animations, dark mode, Ctrl+K search, chat.
4. A tiny beacon (`POST /api/track`) counts the view for **admin → Stats**. It uses `navigator.sendBeacon`, after the page is idle, and skips visitors with "Do Not Track" set.


```mermaid
sequenceDiagram
  participant B as Browser
  participant VC as Vercel
  participant API as Render API
  B->>VC: GET www.sivaneshakumar.in
  VC->>API: GET /api/portfolio (cached 5 min)
  API-->>VC: content
  VC-->>B: ready-made HTML (fast, SEO friendly)
  B->>API: GET /api/portfolio (fresh data)
  B-)API: POST /api/track (beacon, when idle)
```

If Render is asleep or down, the site falls back to the built-in copy of your data ([`backend/src/seed-data.js`](../backend/src/seed-data.js)), so it never shows a blank page.

## How an admin edit goes live

```mermaid
sequenceDiagram
  participant You as You (/admin)
  participant API as Render API
  participant DB as MongoDB
  participant Site as Vercel site
  You->>API: POST /api/auth/login (username + password)
  API-->>You: token (valid 12 h)
  You->>API: PUT /api/content/projects (token)
  API->>DB: save
  Site->>API: next visit: GET /api/portfolio
  API-->>Site: new content (live in seconds, no redeploy)
```

Uploaded images are compressed to WebP in your browser, sent to `POST /api/files` and stored in MongoDB **GridFS**. Files nothing points to any more (replaced photos, old resumes) are deleted automatically after an hour.

## How the chatbot answers

1. The visitor's question goes to `POST /api/chat`. It's rate-limited to 20/min, and the question is saved for **Stats** (only the last 300 are kept).
2. The backend picks the most relevant facts from your portfolio and blog with a BM25 search.
3. It asks **Groq** (`openai/gpt-oss-120b`) to answer only from those facts, and streams the reply word by word.
4. If Groq fails, it tries **Gemini**. If both fail, it answers from the search results directly.

Code: [`backend/src/chat.js`](../backend/src/chat.js).

```mermaid
flowchart TD
  Q[Visitor asks a question] --> RL{Under 20 per minute?}
  RL -- no --> X[Please wait message]
  RL -- yes --> LOG[Save question for Stats]
  LOG --> S[BM25 search: portfolio + blog facts]
  S --> G{Groq answers?}
  G -- yes --> OUT[Stream answer word by word]
  G -- no --> GM{Gemini answers?}
  GM -- yes --> OUT
  GM -- no --> FB[Answer built from search results]
  FB --> OUT
```


## How the contact form works

1. A visitor sends the form, which calls `POST /api/messages`.
2. Spam protection: a hidden "website" field, a minimum typing time and 5 messages/hour per network.
3. The message is saved in MongoDB, then two emails go out through Resend at the same time:
   - **To you** (`NOTIFY_EMAIL`), with *Reply-To* set to the visitor
   - **To the visitor**, a "your message was received" confirmation from `hello@sivaneshakumar.in` with a copy of their message
4. You see it in **admin → Messages** (read/unread, reply, delete).

```mermaid
sequenceDiagram
  participant V as Visitor
  participant API as Render API
  participant DB as MongoDB
  participant RS as Resend
  participant You as Your Gmail
  V->>API: POST /api/messages
  API->>API: spam checks (honeypot, timing, 5/hour)
  API->>DB: save message
  API-->>V: "Message sent"
  par emails at the same time
    API->>RS: notification
    RS->>You: New message (Reply-To = visitor)
  and
    API->>RS: confirmation
    RS->>V: "Your message was received"
  end
```


## How email at the domain works

```mermaid
flowchart LR
  S([Someone]) -->|to hello@| MX[Hostinger MX records] --> IMX[ImprovMX] --> GM([Your Gmail])
  SITE[Backend] -->|API| RS[Resend] -->|DKIM signed| R([Recipient])
  GM -->|Send as hello@<br/>smtp.resend.com:587| RS
```


| Direction | Path |
|---|---|
| Someone emails `hello@sivaneshakumar.in` | Hostinger MX → **ImprovMX** → forwards to your Gmail |
| The site sends an email | Backend → **Resend API** → recipient (signed with DKIM for `sivaneshakumar.in`) |
| You reply as `hello@` from Gmail | Gmail → **Resend SMTP** (`smtp.resend.com:587`) → recipient |

## Where data is stored

```mermaid
erDiagram
  CONTENTS { string _id "profile, projects, ..." object value }
  BLOGS { string slug string title string html bool published }
  UPLOADS { id fileId string filename binary chunks }
  MESSAGES { string name string email string message bool read bool emailed }
  STATS { string _id "YYYY-MM-DD" int views int visitors map projects map refs }
  CHATLOGS { string q date at }
  CONTENTS ||--o{ UPLOADS : "photos, screenshots"
  BLOGS ||--o{ UPLOADS : "cover, images"
```


| What | Where | Collection |
|---|---|---|
| Profile, projects, experience, skills, etc. | MongoDB | `contents` (one document per section) |
| Blog posts | MongoDB | `blogs` |
| Images, resume PDF | MongoDB GridFS | `uploads.files` / `uploads.chunks` |
| Contact messages | MongoDB | `messages` |
| Daily visitor counts | MongoDB | `stats` (one small document per day) |
| Latest chatbot questions | MongoDB | `chatlogs` (capped at 300) |
| Resume-tailor job descriptions and results | **Nowhere.** Processed in memory, never saved | — |
| Theme choice (light/dark) | Visitor's browser `localStorage` | — |
| Blog drafts | Your computer only (`blog-drafts/`, git-ignored) | — |
