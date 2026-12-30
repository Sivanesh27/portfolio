# 5 · Domain and email (Hostinger, ImprovMX, Resend, Gmail)

[← Setup guide](04-setup-guide.md) · [README](../README.md) · Next: [Admin guide →](06-admin-guide.md)

## The DNS records

```mermaid
flowchart TD
  D[sivaneshakumar.in<br/>Hostinger nameservers] --> A["A @ / CNAME www"] --> V[Vercel website]
  D --> MX["MX @"] --> I[ImprovMX] --> G[Gmail]
  D --> SPF["TXT @ v=spf1"] --> I
  D --> DK["TXT resend._domainkey<br/>CNAME send / rsend"] --> R[Resend sending]
  D --> DM["TXT _dmarc"] --> P[Email policy]
  D --> GV["TXT google-site-verification"] --> SC[Search Console]
```


Edit them in **hpanel.hostinger.com → Domains → sivaneshakumar.in → Manage → DNS / Nameservers → DNS records**.
The nameservers are Hostinger's (`aurora.dns-parking.com`, `nebula.dns-parking.com`).

| Type | Name | Content | Priority | Purpose |
|---|---|---|---|---|
| A | `@` | `216.198.79.1` | – | Website (Vercel) |
| CNAME | `www` | `<id>.vercel-dns-017.com` (exact value in Vercel → Domains) | – | Website (Vercel) |
| TXT | `@` | `google-site-verification=…` | – | Google Search Console |
| MX | `@` | `mx1.improvmx.com` | 10 | Receive mail (ImprovMX) |
| MX | `@` | `mx2.improvmx.com` | 20 | Receive mail (backup) |
| TXT | `@` | `v=spf1 include:spf.improvmx.com ~all` | – | Allows ImprovMX for the domain |
| TXT | `resend._domainkey` | `p=MIGf…` (from Resend → Domains) | – | DKIM signature for sending |
| CNAME | `send` | `send.for…mta.net` (from Resend) | – | Resend sending |
| CNAME | `rsend` | `rsend-ap…mta.net` (from Resend) | – | Resend sending |
| TXT | `_dmarc` | `v=DMARC1; p=none;` | – | Email policy. Can be tightened to `p=quarantine` later |

⚠️ **Never delete** the `A @` and `CNAME www` records, or the website goes offline.
⚠️ Have **only one** `TXT @` record starting with `v=spf1`.

## Receiving: hello@ → Gmail (ImprovMX)
1. app.improvmx.com → domain `sivaneshakumar.in` → **Aliases**: `hello` → your Gmail.
2. **DNS Records** tab → **Check again** shows green when the MX and SPF records are right.
3. You can add more aliases for free, e.g. `contact@`, or `*` for anything@.

## Sending from the site (Resend)
1. resend.com → **Domains** → `sivaneshakumar.in` shows **Verified**.
2. Render → Environment: `MAIL_FROM = Portfolio <hello@sivaneshakumar.in>`, plus `RESEND_API_KEY` and `NOTIFY_EMAIL`.
3. **resend.com → Logs** shows every email sent and any error.

## Replying as hello@ from Gmail
Gmail → ⚙ → **See all settings → Accounts and Import → Send mail as**:

| Field | Value |
|---|---|
| SMTP server | `smtp.resend.com` (s-m-**t-p**) |
| Port | `587`, TLS |
| Username | `resend` |
| Password | a Resend API key (`re_…`) with Sending access |

When writing an email, choose `hello@sivaneshakumar.in` in **From**.

## Checking DNS yourself
- **Windows PowerShell:** `Resolve-DnsName sivaneshakumar.in -Type MX`
- **Web:** dnschecker.org, or ImprovMX's inspector.

DNS changes take from a few minutes to a few hours to show up everywhere.
