# 12 · Costs, maintenance and repo visibility

[← Troubleshooting](11-troubleshooting.md) · [README](../README.md)

## Costs
| Item | Cost |
|---|---|
| Domain `sivaneshakumar.in` (Hostinger) | Yearly renewal. Turn on **auto-renew**, and check the renewal price because it is often higher than the first year |
| Everything else (Vercel, Render, Atlas, Resend, ImprovMX, Groq, Gemini, UptimeRobot, GitHub) | Free |

If the domain expires, **both the website and the hello@ email stop**.

## Free-plan limits to know
| Service | Limit | Is it enough? |
|---|---|---|
| Vercel Hobby | 100 GB bandwidth/month | Plenty |
| Render Free | Sleeps after 15 min idle (UptimeRobot prevents it); 750 h/month | Yes, one service |
| MongoDB Atlas M0 | 512 MB | Years of content |
| Resend | 3,000 emails/month, 100/day | Yes (2 emails per contact message) |
| ImprovMX | 25 aliases | Yes |
| Groq | Per-minute/day request caps | Yes; Gemini and search fallback cover overflow |

## Routine checklist
- **Every few months:** log in to Render, Atlas, Resend and ImprovMX so the accounts stay active.
- **Yearly:** renew the domain.
- **If a provider emails about plan changes:** read it. There is almost always another free option.

## Public vs private GitHub repo

```mermaid
flowchart TD
  P[Make repo private] --> V{Vercel connected via GitHub app?}
  V -- yes --> VOK[Keeps deploying]
  V -- no --> VF[Reconnect in Vercel Settings - Git]
  P --> R{Render connected via GitHub app?}
  R -- yes --> ROK[Keeps deploying]
  R -- "no, public URL" --> RF[Edit repository - connect GitHub account]
  P --> M[Make mirror repo private too]
  VOK --> T[Push a small change to confirm]
  ROK --> T
```


The site keeps working if you make the repo private. Vercel and Render connect through their GitHub apps, which work with private repos too. To be sure:

| Where | What to check |
|---|---|
| **GitHub** → github.com/settings/installations → **Vercel** → Configure | Repository access is "All repositories" or includes `portfolio` |
| **GitHub** → same page → **Render** → Configure | Same: include `portfolio` |
| **Vercel** → project → Settings → **Git** | Still shows the connected repo. If not, reconnect |
| **Render** → service → Settings → **Build & Deploy** | Repository still connected. If Render was set up with the **public Git URL** instead of the GitHub app, switch it to the GitHub app (Settings → Repository) |
| **Mirror repo** (`sivaneshakumar2710/portfolio`) | Make it private too, or the code stays public there |
| **Vercel Hobby note** | Private repos owned by your personal account deploy fine. Private repos inside a GitHub *organisation* need Vercel Pro, but this repo is personal, so it doesn't apply |

Nothing else changes: the website, domain, emails, database, keys and analytics don't depend on the repo being public. Links to the GitHub repo (in this README, or on the site if you show it) only work for you once it's private.
