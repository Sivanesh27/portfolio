# 2 · Environment variables (keys and values)

[← Services](01-services.md) · [README](../README.md) · Next: [Architecture →](03-architecture.md)

> 🔒 **The real secret values are deliberately not written here.** This repository is on GitHub, and anyone who sees a key can use it. Real values live only in the Vercel and Render dashboards (and in your local `.env.local` / `backend/.env`, which git ignores). This page lists every key, what it does, where it is set and where to get a new one.


```mermaid
flowchart LR
  subgraph Safe["Stored safely - never in GitHub"]
    VE["Vercel env vars<br/>NEXT_PUBLIC_API_URL<br/>NEXT_PUBLIC_SITE_URL<br/>NEXT_PUBLIC_GA_ID"]
    RE["Render env vars<br/>MONGODB_URI · ADMIN_* · JWT_SECRET<br/>CORS_ORIGINS · GROQ/GEMINI keys<br/>RESEND_API_KEY · NOTIFY_EMAIL · MAIL_FROM"]
    LO["Your PC only<br/>.env.local · backend/.env"]
  end
  GH["GitHub repo<br/>only .env.example templates"]
  VE --> W[Website build]
  RE --> A[API server]
  A --> DB[(MongoDB)]
  A --> AI[Groq / Gemini]
  A --> EM[Resend]
  W -->|calls| A
  GH -. no secrets .-> W
```

## Frontend (Vercel)

Set in **Vercel → project → Settings → Environment Variables** (apply to Production, Preview and Development). After changing one, redeploy: **Deployments → ⋯ → Redeploy**.
For local work, put them in `.env.local` in the repo root (template: [`.env.example`](../.env.example)).

| Key | Required | Value / format | What it does |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | ✅ | `https://portfolio-5zv7.onrender.com` | Address of the backend. Every page and the admin panel call it |
| `NEXT_PUBLIC_SITE_URL` | ✅ | `https://www.sivaneshakumar.in` | Used for canonical links, sitemap, RSS, share cards and SEO |
| `NEXT_PUBLIC_GA_ID` | optional | `G-SMMJH7RQ3W` | Google Analytics 4 ID. Leave empty to turn GA off |

`NEXT_PUBLIC_` values are built into the website and visible to anyone, so they must never be secrets. Vercel refuses to mark them "Sensitive", which is expected. Leave that box unticked.

## Backend (Render)

Set in **Render → your service → Environment**. Saving restarts the service. Local template: [`backend/.env.example`](../backend/.env.example).

| Key | Required | Value / format | Where to get it | What it does |
|---|---|---|---|---|
| `MONGODB_URI` | ✅ | `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority` | Atlas → Database → **Connect** → Drivers | Database connection. `portfolio` is the database name |
| `ADMIN_USERNAME` | ✅ | your chosen username | You choose | Login for `/admin` |
| `ADMIN_PASSWORD` | ✅ | a long password | You choose | Login for `/admin` |
| `JWT_SECRET` | ✅ | 40+ random characters | Any password generator | Signs admin login tokens (valid 12 hours). Changing it logs everyone out |
| `CORS_ORIGINS` | ✅ | `https://sivaneshakumar.in,https://www.sivaneshakumar.in,http://localhost:3000` | — | Which websites may call the API. Add any new domain here |
| `GROQ_API_KEY` | recommended | `gsk_…` | console.groq.com → API Keys | Main AI for chatbot and resume tailor |
| `GEMINI_API_KEY` | optional | `AIza…` | aistudio.google.com → Get API key | Backup AI |
| `GROQ_MODELS` | optional | default `openai/gpt-oss-120b,openai/gpt-oss-20b` | — | Groq models tried in order |
| `GEMINI_MODELS` | optional | default `gemini-3.5-flash-lite` | — | Gemini models tried in order |
| `CHAT_RATE_PER_MIN` | optional | default `20` | — | Chat messages per minute per visitor |
| `RESEND_API_KEY` | for email | `re_…` | resend.com → API Keys (Sending access) | Sends notifications and confirmations |
| `NOTIFY_EMAIL` | for email | your Gmail address | — | Where new contact messages are sent |
| `MAIL_FROM` | for email | `Portfolio <hello@sivaneshakumar.in>` | — | Sender address. Must be on the domain verified in Resend. Visitor confirmations are only sent when this is set |
| `SITE_URL` | optional | default `https://www.sivaneshakumar.in` | — | Link shown in the confirmation email |
| `BREVO_API_KEY` | optional | `xkeysib-…` | brevo.com | Alternative to Resend (not used now) |

With no AI keys, the chatbot still works using a built-in keyword search over your portfolio (less fluent). With no email keys, messages are still saved in **admin → Messages**.

## Other places where values live (not environment variables)

| Where | Value | Notes |
|---|---|---|
| Gmail → Settings → Accounts → Send mail as | SMTP `smtp.resend.com`, port `587`, user `resend`, password = a Resend API key | Lets Gmail send as `hello@`. A separate Resend key named `gmail` is used |
| ImprovMX → Aliases | `hello` → your Gmail | Forwarding |
| UptimeRobot monitor | `https://portfolio-5zv7.onrender.com/health`, every 5 min | Keeps Render awake |
| Hostinger DNS | see [Domain and email](05-domain-and-email.md) | |
| Admin panel → Profile | name, email, photo, links | Stored in MongoDB, not in code |

## If a key leaks

```mermaid
flowchart TD
  L[Key leaked] --> N[Create new key at provider]
  N --> D[Delete the old key]
  D --> P[Paste new key in Render or Vercel]
  P --> S[Save - service restarts]
  S --> T[Test: chat, contact form, admin login]
```


1. Create a new key at the provider (Groq, Resend, Gemini) and delete the old one.
2. Paste the new one in Render → Environment → Save.
3. For `MONGODB_URI`: Atlas → Database Access → edit user → new password, then update the URI on Render.
4. For `ADMIN_PASSWORD` / `JWT_SECRET`: change them on Render.
5. If the leaked key was in a git commit, removing the file isn't enough because the history keeps it. Rotating the key, as above, is the real fix.
