# 8 · Backend API reference

[← Features](07-features.md) · [README](../README.md) · Next: [Project structure →](09-project-structure.md)

Base URL: `https://portfolio-5zv7.onrender.com`. 🔒 means the route needs the admin token (`Authorization: Bearer <token>` from login).

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/` , `/health` | | Status check (used by UptimeRobot) |
| GET | `/api/portfolio` | | All site content |
| GET | `/api/sitemap-meta` | | Last edit dates for the sitemap |
| POST | `/api/auth/login` | | Username + password → token (12 h) |
| GET | `/api/auth/me` | 🔒 | Check the token |
| PUT | `/api/content/:key` | 🔒 | Save a section (profile, projects, …) |
| POST | `/api/content/:key/reset` | 🔒 | Reset a section to the seed data |
| POST | `/api/files` | 🔒 | Upload an image/file (max 10 MB) |
| GET | `/api/files/:id` | | Serve a stored file |
| DELETE | `/api/files/:id` | 🔒 | Delete a file |
| PUT | `/api/resume` | 🔒 | Save resume settings |
| POST / DELETE | `/api/resume/pdf` | 🔒 | Upload / remove resume PDF |
| GET | `/api/resume/download` | | Download the resume PDF |
| GET | `/api/blogs` , `/api/blogs/:slug` | | Published posts (all posts for admin) |
| POST / PUT / DELETE | `/api/blogs` , `/api/blogs/:id` | 🔒 | Create / edit / delete posts |
| POST | `/api/tailor/extract` | 🔒 | Read text from a job-description file |
| POST | `/api/tailor` | 🔒 | Tailor the resume to a job description (nothing stored) |
| POST | `/api/messages` | | Contact form (5/hour per network) |
| GET | `/api/messages` | 🔒 | List messages |
| PATCH / DELETE | `/api/messages/:id` | 🔒 | Mark read / delete |
| POST | `/api/track` | | Count a page or project view |
| GET | `/api/stats?days=30` | 🔒 | Stats dashboard data |
| POST | `/api/chat` | | Chatbot (streams the reply, 20/min) |
