# 11 · Troubleshooting

[← Local development](10-local-development.md) · [README](../README.md) · Next: [Costs and maintenance →](12-costs-and-maintenance.md)


```mermaid
flowchart TD
  S[Something is wrong] --> W{Website loads?}
  W -- no --> DNS{DNS records OK?}
  DNS -- no --> FIX1[Re-add A @ and CNAME www]
  DNS -- yes --> VL[Vercel build logs]
  W -- yes --> API{Backend /health ok?}
  API -- no --> RL[Render logs + UptimeRobot]
  API -- yes --> F{Which feature?}
  F -- chat --> K[Check GROQ_API_KEY]
  F -- email --> RS[Resend Logs + MAIL_FROM]
  F -- admin --> C[Check CORS_ORIGINS + password]
```

| Problem | Likely cause | Fix |
|---|---|---|
| Site shows old content after an edit | Browser cache | Hard-refresh (Ctrl+Shift+R). Visitors get fresh data in the browser at once; the server copy (for Google and share previews) refreshes every 5 minutes |
| Admin says "network error" / login fails | Render asleep or `CORS_ORIGINS` missing your domain | Open `/health` on the backend; check UptimeRobot; check `CORS_ORIGINS` on Render |
| First load very slow | Render woke from sleep (~30–50 s) | Make sure the UptimeRobot monitor is active |
| Chatbot answers are basic / robotic | AI keys missing or limit hit | Check `GROQ_API_KEY` on Render and the Render logs |
| No notification emails | Missing `RESEND_API_KEY` / `NOTIFY_EMAIL`, or domain not verified | Resend → Logs; Resend → Domains shows Verified |
| Visitor gets no confirmation | `MAIL_FROM` not set to `hello@sivaneshakumar.in` | Set it on Render |
| Mail to hello@ not arriving | MX/SPF records wrong | ImprovMX → DNS Records → Check again; compare with [Domain and email](05-domain-and-email.md) |
| Emails land in spam | New domain | Mark "Not spam" a few times; keep the DKIM and DMARC records |
| Website offline after DNS edit | `A @` or `CNAME www` deleted | Re-add from Vercel → Settings → Domains |
| Vercel build fails | Code error or env var issue | Vercel → Deployments → the failed one → Build logs |
| Render deploy fails | Package or start error | Render → Logs |
| Database full | 512 MB Atlas limit (unlikely) | Delete unused blog images/old messages; Atlas → Metrics shows size |

Where to look for errors:
- **Render → Logs:** backend
- **Vercel → Deployments / Logs:** frontend
- **Resend → Logs:** email
- **Browser F12 → Console:** page
