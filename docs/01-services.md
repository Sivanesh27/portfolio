# 1 · Services: which website does what

[← Back to README](../README.md) · Next: [Environment variables →](02-environment-variables.md)

The portfolio is built from free services. The only paid item is the domain.

```mermaid
mindmap
  root((sivaneshakumar.in))
    Code
      GitHub main repo
      GitHub mirror repo
    Website
      Vercel
    Backend
      Render
      UptimeRobot keeps it awake
    Data
      MongoDB Atlas
    AI
      Groq main
      Gemini backup
    Email
      Resend sends
      ImprovMX receives
      Gmail inbox
    Domain
      Hostinger DNS - paid yearly
    Insights
      Admin Stats tab
      Google Analytics
      Search Console
```


| Service | Used for | Dashboard | Plan | Cost |
|---|---|---|---|---|
| **GitHub** | Stores the code. Vercel and Render deploy from it automatically | github.com/Sivanesh27/portfolio (main) · github.com/sivaneshakumar2710/portfolio (mirror) | Free | ₹0 |
| **Vercel** | Hosts the website (Next.js frontend) at `www.sivaneshakumar.in` | vercel.com/dashboard | Hobby | ₹0 |
| **Render** | Runs the backend API (Express) at `https://portfolio-5zv7.onrender.com` | dashboard.render.com | Free web service | ₹0 |
| **MongoDB Atlas** | The database: all site content, blog posts, uploaded images and PDFs, messages, stats | cloud.mongodb.com | M0 (512 MB) | ₹0 |
| **UptimeRobot** | Pings the backend every 5 minutes so Render's free server doesn't fall asleep | uptimerobot.com | Free | ₹0 |
| **Hostinger** | Where the domain `sivaneshakumar.in` was bought, and where its DNS records live | hpanel.hostinger.com | Domain only | **Paid yearly** |
| **Resend** | Sends emails: your new-message notification and the visitor's confirmation, from `hello@sivaneshakumar.in`. Also the SMTP server Gmail uses to send as `hello@` | resend.com | Free (3,000/month, 100/day) | ₹0 |
| **ImprovMX** | Forwards mail sent to `hello@sivaneshakumar.in` into your Gmail | app.improvmx.com | Free | ₹0 |
| **Gmail** | Your inbox. "Send mail as" lets you reply as `hello@sivaneshakumar.in` | mail.google.com | Free | ₹0 |
| **Groq** | Main AI model for the chatbot and the resume tailor (`openai/gpt-oss-120b`) | console.groq.com | Free API key | ₹0 |
| **Google AI Studio (Gemini)** | Backup AI model if Groq fails or hits a limit | aistudio.google.com | Free API key | ₹0 |
| **Google Analytics 4** | Optional extra visitor analytics (ID `G-SMMJH7RQ3W`) | analytics.google.com | Free | ₹0 |
| **Google Search Console** | Shows how the site appears in Google search. Verified by a TXT record in Hostinger | search.google.com/search-console | Free | ₹0 |

> The built-in **Stats** tab in the admin panel counts visitors itself, with no cookies and no third parties. Google Analytics is extra and optional.

## What runs where

```
Visitor's browser
   │
   ├──► www.sivaneshakumar.in ──► Vercel       (pages, images, share cards, RSS)
   │                                 │
   └──► portfolio-5zv7.onrender.com ◄┘ Render  (API: content, chat, contact, stats, admin)
                    │
                    ├──► MongoDB Atlas        (data + files)
                    ├──► Groq → Gemini        (AI answers)
                    └──► Resend               (emails)

Mail to hello@sivaneshakumar.in ──► ImprovMX ──► your Gmail
Gmail "send as hello@"           ──► Resend SMTP ──► recipient
UptimeRobot ──(every 5 min)──► Render /health
```

The full picture is in [Architecture](03-architecture.md).

## Logins to keep

Keep a note in a password manager of the account used for each service above. Log in to **Render, MongoDB Atlas, Resend and ImprovMX** every few months, because some free plans pause accounts that stay unused for a long time.
