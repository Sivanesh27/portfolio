# 10 · Running it on your computer

[← Project structure](09-project-structure.md) · [README](../README.md) · Next: [Troubleshooting →](11-troubleshooting.md)

Needs **Node.js 18.18+** (20 recommended) and Git.

```bash
git clone https://github.com/Sivanesh27/portfolio.git
cd portfolio

# Frontend
cp .env.example .env.local          # then edit the values
npm install
npm run dev                         # http://localhost:3000

# Backend (second terminal)
cd backend
cp .env.example .env                # then add MONGODB_URI, ADMIN_*, JWT_SECRET, keys
npm install
npm run dev                         # http://localhost:10000
```

To use the local backend, set `NEXT_PUBLIC_API_URL=http://localhost:10000` in `.env.local`.
`.env.local` and `backend/.env` are git-ignored, so they're never pushed.

## Making a change go live

```mermaid
flowchart LR
  E[Edit code] --> B[npm run build] --> C[git commit] --> P[git push origin main]
  P --> V[Vercel builds website]
  P --> R[Render builds API]
  V --> L[Live in 1-3 min]
  R --> L
  P --> M[git push second main - mirror]
```

```bash
npm run build                       # check it builds
git add -A && git commit -m "What changed"
git push origin main                # Vercel + Render deploy automatically
git push second main                # mirror repo (optional)
```

Rolling back: in Vercel → **Deployments**, open an older one → **Promote to Production**. In Render → **Events**, pick an older deploy → **Rollback**.
