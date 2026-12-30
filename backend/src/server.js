import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import multer from 'multer'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import { Readable } from 'node:stream'
import rateLimit from 'express-rate-limit'
import seed from './seed-data.js'
import { answerChat, streamChat } from './chat.js'
import { tailorResume } from './tailor.js'

try { process.loadEnvFile?.() } catch { /* no .env file: fine on Render */ }

const {
  MONGODB_URI,
  ADMIN_USERNAME = 'admin',
  ADMIN_PASSWORD,
  JWT_SECRET,
  CORS_ORIGINS = '',
  PORT = 10000,
} = process.env

if (!MONGODB_URI || !ADMIN_PASSWORD || !JWT_SECRET) {
  console.error('Missing env: MONGODB_URI, ADMIN_PASSWORD and JWT_SECRET are required.')
  process.exit(1)
}

// Sections the admin may edit. Everything else is rejected.
const SECTIONS = Object.keys(seed).filter((k) => k !== 'resume')

// ------------------------------------------------------------------ database
const Content = mongoose.model(
  'Content',
  new mongoose.Schema({ _id: String, value: mongoose.Schema.Types.Mixed }, { timestamps: true, minimize: false }),
)
// Blog posts live in their own collection so the portfolio payload stays small.
// Images inside posts are uploaded files referenced by URL, never base64.
const Blog = mongoose.model(
  'Blog',
  new mongoose.Schema(
    {
      slug: { type: String, unique: true, index: true },
      title: String,
      excerpt: String,
      cover: String,
      tags: [String],
      color: String,
      featured: { type: Boolean, default: false },
      published: { type: Boolean, default: true },
      readMins: Number,
      html: String,
      date: Date,
    },
    { timestamps: true },
  ),
)
const BLOG_LIST_FIELDS = 'slug title excerpt cover tags color featured published readMins date updatedAt'

// Analytics: one small document per day with counters (not one row per visit),
// plus the last 300 chatbot questions. Keeps storage tiny on the free MongoDB tier.
const Stat = mongoose.model('Stat', new mongoose.Schema({ _id: String, views: Number, visitors: Number, paths: mongoose.Schema.Types.Mixed, projects: mongoose.Schema.Types.Mixed, refs: mongoose.Schema.Types.Mixed, devices: mongoose.Schema.Types.Mixed, chats: Number }, { minimize: false }))
const ChatLog = mongoose.model('ChatLog', new mongoose.Schema({ q: String, at: { type: Date, default: Date.now } }))
const day = (d = new Date()) => d.toISOString().slice(0, 10)
const statKey = (s) => String(s || '').slice(0, 80).replace(/[.$]/g, '_') || 'unknown'

// Contact-form messages from visitors (shown in /admin → Messages).
const Message = mongoose.model(
  'Message',
  new mongoose.Schema(
    { name: String, email: String, subject: String, message: String, read: { type: Boolean, default: false }, emailed: { type: Boolean, default: false } },
    { timestamps: true },
  ),
)

let bucket

async function connect() {
  await mongoose.connect(MONGODB_URI)
  bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'files' })
  // Seed any section that does not exist yet (first run, or a newly added section).
  for (const [key, value] of Object.entries(seed)) {
    await Content.updateOne({ _id: key }, { $setOnInsert: { value } }, { upsert: true })
  }
  console.log('MongoDB connected')
}

async function getAll() {
  const docs = await Content.find().lean()
  const out = {}
  for (const d of docs) out[d._id] = d.value
  return out
}

// Delete stored files nothing points at any more (old photos, replaced
// screenshots, old resumes). Files younger than an hour are kept so an
// upload that has not been saved yet is not lost.
async function collectGarbage() {
  try {
    const all = JSON.stringify(await getAll()) + JSON.stringify(await Blog.find({}, 'cover html').lean())
    const used = new Set([...all.matchAll(/\/api\/files\/([a-f0-9]{24})/g)].map((m) => m[1]))
    const resume = (await Content.findById('resume').lean())?.value
    if (resume?.pdfFileId) used.add(String(resume.pdfFileId))
    const cutoff = new Date(Date.now() - 60 * 60 * 1000)
    const files = await bucket.find({ uploadDate: { $lt: cutoff } }).toArray()
    for (const f of files) {
      if (!used.has(String(f._id))) await bucket.delete(f._id).catch(() => {})
    }
  } catch (e) {
    console.error('GC failed:', e.message)
  }
}

async function deleteFile(id) {
  if (!id || !mongoose.isValidObjectId(id)) return
  await bucket.delete(new mongoose.Types.ObjectId(String(id))).catch(() => {})
}

function saveBuffer(buffer, filename, contentType) {
  return new Promise((resolve, reject) => {
    const up = bucket.openUploadStream(filename, { metadata: { contentType } })
    Readable.from(buffer).pipe(up).on('error', reject).on('finish', () => resolve(up.id))
  })
}

// ---------------------------------------------------------------------- app
const app = express()
app.set('trust proxy', 1)

const allowed = CORS_ORIGINS.split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean)
app.use(
  cors({
    origin(origin, cb) {
      // Allow no-origin requests (UptimeRobot, curl) and the sites in CORS_ORIGINS.
      if (!origin || allowed.includes('*') || allowed.includes(origin)) return cb(null, true)
      cb(null, false)
    },
  }),
)
app.use(express.json({ limit: '3mb' }))

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/|^application\/pdf$/.test(file.mimetype)),
})

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  try {
    jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Not logged in' })
  }
}

const safeEqual = (a, b) => {
  const ha = crypto.createHash('sha256').update(String(a)).digest()
  const hb = crypto.createHash('sha256').update(String(b)).digest()
  return crypto.timingSafeEqual(ha, hb)
}

// ------------------------------------------------------------------- routes
app.get('/', (_req, res) => res.json({ ok: true, service: 'portfolio-api' }))
app.get('/health', (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1, time: Date.now() }))

app.get('/api/portfolio', async (_req, res, next) => {
  try {
    const data = await getAll()
    res.set('Cache-Control', 'no-store')
    res.json(data)
  } catch (e) { next(e) }
})

// Last-edit dates only (no content), for the frontend sitemap's <lastmod>.
app.get('/api/sitemap-meta', async (_req, res, next) => {
  try {
    const docs = await Content.find({}, '_id updatedAt').lean()
    const latest = (ids) => docs.filter((d) => ids.includes(d._id) && d.updatedAt).map((d) => d.updatedAt).sort((a, b) => b - a)[0] || null
    res.set('Cache-Control', 'public, max-age=300')
    res.json({ portfolio: latest(SECTIONS), resume: latest(['resume']) })
  } catch (e) { next(e) }
})

app.post(
  '/api/auth/login',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false }),
  (req, res) => {
    const { username = '', password = '' } = req.body || {}
    if (safeEqual(username, ADMIN_USERNAME) && safeEqual(password, ADMIN_PASSWORD)) {
      return res.json({ token: jwt.sign({ sub: 'admin' }, JWT_SECRET, { expiresIn: '12h' }) })
    }
    res.status(401).json({ error: 'Wrong username or password' })
  },
)
app.get('/api/auth/me', auth, (_req, res) => res.json({ ok: true }))

app.put('/api/content/:key', auth, async (req, res, next) => {
  try {
    const { key } = req.params
    if (!SECTIONS.includes(key)) return res.status(400).json({ error: 'Unknown section' })
    const value = req.body?.value
    if (value === undefined) return res.status(400).json({ error: 'Missing value' })
    await Content.updateOne({ _id: key }, { $set: { value } }, { upsert: true })
    res.json({ ok: true })
    collectGarbage()
  } catch (e) { next(e) }
})

// Reset one section (or everything) back to the built-in starter content.
app.post('/api/content/:key/reset', auth, async (req, res, next) => {
  try {
    const { key } = req.params
    const keys = key === 'all' ? Object.keys(seed) : [key]
    if (!keys.every((k) => k in seed)) return res.status(400).json({ error: 'Unknown section' })
    for (const k of keys) await Content.updateOne({ _id: k }, { $set: { value: seed[k] } }, { upsert: true })
    res.json({ ok: true })
  } catch (e) { next(e) }
})

app.post('/api/files', auth, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Only images or PDFs up to 10 MB' })
    const id = await saveBuffer(req.file.buffer, req.file.originalname, req.file.mimetype)
    res.json({ id: String(id), url: `/api/files/${id}` })
  } catch (e) { next(e) }
})

app.delete('/api/files/:id', auth, async (req, res) => {
  await deleteFile(req.params.id)
  res.json({ ok: true })
})

async function streamFile(id, res, { download } = {}) {
  if (!mongoose.isValidObjectId(id)) return res.status(404).end()
  const _id = new mongoose.Types.ObjectId(String(id))
  const [file] = await bucket.find({ _id }).toArray()
  if (!file) return res.status(404).end()
  res.set('Content-Type', file.metadata?.contentType || 'application/octet-stream')
  res.set('Content-Length', String(file.length))
  res.set('Cache-Control', 'public, max-age=31536000, immutable')
  res.set('Cross-Origin-Resource-Policy', 'cross-origin')
  if (download) res.set('Content-Disposition', `inline; filename="${download}"`)
  bucket.openDownloadStream(_id).on('error', () => res.end()).pipe(res)
}

app.get('/api/files/:id', async (req, res, next) => {
  try { await streamFile(req.params.id, res) } catch (e) { next(e) }
})

// ------------------------------------------------------------------- resume
async function getResume() {
  return (await Content.findById('resume').lean())?.value || { ...seed.resume }
}
async function setResume(patch) {
  const value = { ...(await getResume()), ...patch }
  await Content.updateOne({ _id: 'resume' }, { $set: { value } }, { upsert: true })
  return value
}

// Save mode and/or the edited resume document.
app.put('/api/resume', auth, async (req, res, next) => {
  try {
    const patch = {}
    if (['generated', 'custom', 'pdf'].includes(req.body?.mode)) patch.mode = req.body.mode
    if (typeof req.body?.html === 'string') patch.html = req.body.html
    res.json(await setResume(patch))
  } catch (e) { next(e) }
})

// Upload a new resume PDF: the previous one is deleted from storage.
app.post('/api/resume/pdf', auth, upload.single('file'), async (req, res, next) => {
  try {
    if (req.file?.mimetype !== 'application/pdf') return res.status(400).json({ error: 'Please upload a PDF' })
    const old = await getResume()
    const id = await saveBuffer(req.file.buffer, req.file.originalname, 'application/pdf')
    const value = await setResume({ pdfFileId: String(id), pdfName: req.file.originalname, mode: 'pdf' })
    if (old.pdfFileId) await deleteFile(old.pdfFileId)
    res.json(value)
  } catch (e) { next(e) }
})

app.delete('/api/resume/pdf', auth, async (_req, res, next) => {
  try {
    const old = await getResume()
    await deleteFile(old.pdfFileId)
    res.json(await setResume({ pdfFileId: '', pdfName: '', mode: old.mode === 'pdf' ? 'generated' : old.mode }))
  } catch (e) { next(e) }
})

app.get('/api/resume/download', async (_req, res, next) => {
  try {
    const r = await getResume()
    if (!r.pdfFileId) return res.status(404).json({ error: 'No PDF uploaded' })
    await streamFile(r.pdfFileId, res, { download: 'Sivaneshakumar_Resume.pdf' })
  } catch (e) { next(e) }
})

// --------------------------------------------------------------------- blog
const slugify = (s) =>
  String(s || 'post').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'post'

// The editor is admin-only, but strip anything executable before it is shown publicly.
const sanitize = (html) =>
  String(html || '')
    .replace(/<\s*(script|style|iframe|object|embed|form)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|form|meta|link)[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/src\s*=\s*(["'])data:[^"']*\1/gi, 'src=""') // no base64 blobs in the database

const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()

function blogFields(body = {}) {
  const html = sanitize(body.html).slice(0, 400_000)
  const text = textOf(html)
  return {
    title: String(body.title || 'Untitled').trim().slice(0, 200),
    excerpt: String(body.excerpt || '').trim().slice(0, 400) || text.slice(0, 220),
    cover: String(body.cover || '').trim() || (html.match(/<img[^>]+src="([^"]+)"/i)?.[1] ?? ''),
    tags: (Array.isArray(body.tags) ? body.tags : []).map((t) => String(t).trim()).filter(Boolean).slice(0, 10),
    color: /^#[0-9a-f]{6}$/i.test(body.color || '') ? body.color : '',
    featured: !!body.featured,
    published: body.published !== false,
    readMins: Math.max(1, Math.round(text.split(' ').length / 200)),
    date: body.date ? new Date(body.date) : new Date(),
    html,
  }
}

async function uniqueSlug(base, exceptId) {
  let slug = slugify(base)
  for (let n = 2; await Blog.exists({ slug, ...(exceptId ? { _id: { $ne: exceptId } } : {}) }); n++) slug = `${slugify(base)}-${n}`
  return slug
}

const isAdmin = (req) => {
  try { jwt.verify((req.headers.authorization || '').replace(/^Bearer\s+/i, ''), JWT_SECRET); return true } catch { return false }
}

// List (no body text, so it stays light). Admins also see drafts.
app.get('/api/blogs', async (req, res, next) => {
  try {
    const q = isAdmin(req) && req.query.all ? {} : { published: true }
    const posts = await Blog.find(q, BLOG_LIST_FIELDS).sort({ featured: -1, date: -1 }).lean()
    res.set('Cache-Control', 'no-store')
    res.json(posts)
  } catch (e) { next(e) }
})

app.get('/api/blogs/:slug', async (req, res, next) => {
  try {
    const post = await Blog.findOne({ slug: req.params.slug }).lean()
    if (!post || (!post.published && !isAdmin(req))) return res.status(404).json({ error: 'Post not found' })
    res.set('Cache-Control', 'no-store')
    res.json(post)
  } catch (e) { next(e) }
})

app.post('/api/blogs', auth, async (req, res, next) => {
  try {
    const f = blogFields(req.body)
    const post = await Blog.create({ ...f, slug: await uniqueSlug(req.body?.slug || f.title) })
    res.json(post)
  } catch (e) { next(e) }
})

app.put('/api/blogs/:id', auth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Post not found' })
    const f = blogFields(req.body)
    const slug = await uniqueSlug(req.body?.slug || f.title, req.params.id)
    const post = await Blog.findByIdAndUpdate(req.params.id, { $set: { ...f, slug } }, { new: true })
    if (!post) return res.status(404).json({ error: 'Post not found' })
    res.json(post)
    collectGarbage()
  } catch (e) { next(e) }
})

app.delete('/api/blogs/:id', auth, async (req, res, next) => {
  try {
    if (mongoose.isValidObjectId(req.params.id)) await Blog.findByIdAndDelete(req.params.id)
    res.json({ ok: true })
    collectGarbage()
  } catch (e) { next(e) }
})

// --------------------------------------------------------------------- chat
const chatLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: Number(process.env.CHAT_RATE_PER_MIN || 20),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'You are sending messages quickly. Please wait a few seconds.' },
})

// Published posts as plain text, cached briefly so every chat message doesn't hit the DB twice.
let blogCache = { at: 0, posts: [] }
async function blogsForChat() {
  if (Date.now() - blogCache.at < 60_000) return blogCache.posts
  const docs = await Blog.find({ published: true }, 'slug title excerpt tags featured date html').sort({ date: -1 }).limit(30).lean()
  const posts = docs.map(({ html, ...b }) => ({ ...b, text: textOf(html || '') }))
  blogCache = { at: Date.now(), posts }
  return posts
}

// ------------------------------------------------------------ resume tailoring
// Admin only. Job descriptions, extracted text and tailored resumes are kept in
// memory for the length of the request and never written to the database.
const jdUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1 } })
const tailorLimit = rateLimit({ windowMs: 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false })

async function textFromFile(file) {
  const name = (file.originalname || '').toLowerCase()
  const type = file.mimetype || ''
  if (type === 'application/pdf' || name.endsWith('.pdf')) {
    const { getDocumentProxy, extractText } = await import('unpdf')
    const pdf = await getDocumentProxy(new Uint8Array(file.buffer))
    const { text } = await extractText(pdf, { mergePages: true })
    return Array.isArray(text) ? text.join('\n') : String(text || '')
  }
  if (name.endsWith('.docx') || type.includes('officedocument.wordprocessingml')) {
    const mammoth = (await import('mammoth')).default
    const { value } = await mammoth.extractRawText({ buffer: file.buffer })
    return value
  }
  if (name.endsWith('.doc') || type === 'application/msword') {
    const e = new Error('Old .doc files are not supported. Save it as .docx or PDF in Word, or paste the text.'); e.status = 400; throw e
  }
  if (/^text\//.test(type) || /\.(txt|md|rtf|html?)$/.test(name)) {
    return file.buffer.toString('utf8').replace(/<[^>]+>/g, ' ').replace(/\{\\[^}]*\}|\\[a-z]+\d* ?/gi, ' ')
  }
  const e = new Error('Unsupported file. Use PDF, Word (.docx), text, or an image.'); e.status = 400; throw e
}

app.post('/api/tailor/extract', auth, tailorLimit, jdUpload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' })
    const text = (await textFromFile(req.file)).replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
    req.file.buffer = null
    res.set('Cache-Control', 'no-store')
    res.json({ text, scanned: !text })
  } catch (e) { next(e) }
})

app.post('/api/tailor', auth, tailorLimit, async (req, res, next) => {
  try {
    const jd = String(req.body?.jd || '').trim()
    if (jd.length < 80) return res.status(400).json({ error: 'The job description is too short. Paste the full posting.' })
    const result = await tailorResume(await getAll(), jd)
    res.set('Cache-Control', 'no-store')
    res.json(result)
  } catch (e) { next(e) }
})

// ------------------------------------------------------------ contact form
const contactLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Too many messages from this network. Please try again later or email directly.' } })
const escHtml = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

async function sendNotification(m) {
  const to = process.env.NOTIFY_EMAIL
  if (!to) return false
  const subject = `Portfolio message: ${m.subject || 'New message'} (from ${m.name})`
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0f172a;line-height:1.5">
    <h2 style="margin:0 0 12px;color:#4F46E5">New message from your portfolio</h2>
    <p><b>Name:</b> ${escHtml(m.name)}<br><b>Email:</b> <a href="mailto:${escHtml(m.email)}">${escHtml(m.email)}</a><br><b>Subject:</b> ${escHtml(m.subject || '(none)')}<br><b>Received:</b> ${new Date(m.createdAt).toUTCString()}</p>
    <div style="white-space:pre-wrap;padding:12px 14px;background:#f1f5f9;border-radius:8px">${escHtml(m.message)}</div>
    <p style="color:#64748b;font-size:12px">Reply to this email to answer ${escHtml(m.name)} directly. All messages are also in /admin → Messages.</p></div>`
  const text = `Name: ${m.name}\nEmail: ${m.email}\nSubject: ${m.subject || '(none)'}\n\n${m.message}`
  try {
    if (process.env.RESEND_API_KEY) {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.MAIL_FROM || 'Portfolio <onboarding@resend.dev>', to: [to], reply_to: m.email, subject, html, text }),
      })
      if (!r.ok) throw new Error(`Resend ${r.status} ${(await r.text()).slice(0, 200)}`)
      return true
    }
    if (process.env.BREVO_API_KEY) {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: { name: 'Portfolio', email: process.env.MAIL_FROM || to }, to: [{ email: to }], replyTo: { email: m.email, name: m.name }, subject, htmlContent: html, textContent: text }),
      })
      if (!r.ok) throw new Error(`Brevo ${r.status} ${(await r.text()).slice(0, 200)}`)
      return true
    }
  } catch (e) { console.warn('notification email failed:', e.message) }
  return false
}

/**
 * "We got your message" email to the visitor. Only sent through Resend with MAIL_FROM on a verified
 * domain (Resend's test sender can't email other people). Replies go to the owner's inbox.
 */
async function sendConfirmation(m) {
  const from = process.env.MAIL_FROM
  if (!process.env.RESEND_API_KEY || !from || /resend\.dev/i.test(from)) return false
  let owner = 'Sivaneshakumar'
  try { owner = (await Content.findById('profile').lean())?.value?.name || owner } catch {}
  const first = escHtml(m.name.split(/\s+/)[0])
  const site = process.env.SITE_URL || 'https://www.sivaneshakumar.in'
  const replyTo = (from.match(/<([^>]+)>/)?.[1] || from).trim()
  const subject = `Thanks for reaching out, ${m.name.split(/\s+/)[0]}. Your message was received`
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#0f172a;line-height:1.6;max-width:560px">
    <p>Hi ${first},</p>
    <p>Thank you for getting in touch. Your message has reached me, and I'll reply to this email address as soon as I can, usually within 2 to 3 days.</p>
    <p style="margin:20px 0 6px;color:#64748b;font-size:13px">A copy of what you sent${m.subject ? `: <b>${escHtml(m.subject)}</b>` : ''}</p>
    <div style="white-space:pre-wrap;padding:12px 14px;background:#f1f5f9;border-radius:8px;font-size:14px">${escHtml(m.message)}</div>
    <p style="margin-top:20px">If you have anything to add, just reply to this email.</p>
    <p>Best regards,<br><b>${escHtml(owner)}</b><br><a href="${site}" style="color:#4F46E5">${site.replace(/^https?:\/\//, '')}</a></p>
    <p style="color:#94a3b8;font-size:12px;margin-top:24px">You're receiving this because this address was entered in the contact form on ${site.replace(/^https?:\/\//, '')}. If that wasn't you, you can ignore this email.</p></div>`
  const text = `Hi ${m.name.split(/\s+/)[0]},\n\nThank you for getting in touch. Your message has reached me, and I'll reply to this email address as soon as I can, usually within 2 to 3 days.\n\nA copy of what you sent${m.subject ? ` (${m.subject})` : ''}:\n\n${m.message}\n\nIf you have anything to add, just reply to this email.\n\nBest regards,\n${owner}\n${site}`
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [m.email], reply_to: replyTo, subject, html, text }),
    })
    if (!r.ok) throw new Error(`Resend ${r.status} ${(await r.text()).slice(0, 200)}`)
    return true
  } catch (e) { console.warn('confirmation email failed:', e.message); return false }
}

app.post('/api/messages', contactLimit, async (req, res, next) => {
  try {
    const b = req.body || {}
    // Bots: hidden "website" field filled in, or form sent faster than a human can type.
    if (b.website || (Number(b.elapsed) > 0 && Number(b.elapsed) < 2500)) return res.json({ ok: true })
    const name = String(b.name || '').trim().slice(0, 120)
    const email = String(b.email || '').trim().slice(0, 200)
    const subject = String(b.subject || '').trim().slice(0, 200)
    const message = String(b.message || '').trim().slice(0, 5000)
    if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' })
    if (message.length < 10) return res.status(400).json({ error: 'Please write a slightly longer message.' })
    const m = await Message.create({ name, email, subject, message })
    res.json({ ok: true })
    const [emailed] = await Promise.all([sendNotification(m), sendConfirmation(m)])
    if (emailed) await Message.updateOne({ _id: m._id }, { emailed: true })
  } catch (e) { next(e) }
})

app.get('/api/messages', auth, async (_req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store')
    res.json(await Message.find({}).sort({ createdAt: -1 }).limit(500).lean())
  } catch (e) { next(e) }
})

app.patch('/api/messages/:id', auth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
    const m = await Message.findByIdAndUpdate(req.params.id, { read: !!req.body?.read }, { new: true }).lean()
    if (!m) return res.status(404).json({ error: 'Not found' })
    res.json(m)
  } catch (e) { next(e) }
})

app.delete('/api/messages/:id', auth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
    await Message.deleteOne({ _id: req.params.id })
    res.json({ ok: true })
  } catch (e) { next(e) }
})

// ------------------------------------------------------------ analytics
const trackLimit = rateLimit({ windowMs: 60 * 1000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false })
app.post('/api/track', trackLimit, express.text({ type: '*/*', limit: '2kb' }), async (req, res) => {
  res.status(204).end() // reply first; counting never slows the visitor
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    if (/bot|crawl|spider|slurp|preview|headless/i.test(req.get('user-agent') || '')) return
    const inc = {}
    if (b.type === 'view') {
      inc.views = 1
      if (b.new) inc.visitors = 1
      inc[`paths.${statKey(b.path)}`] = 1
      let ref = 'direct'
      try { if (b.ref) ref = new URL(b.ref).hostname.replace(/^www\./, '') } catch {}
      if (b.new) inc[`refs.${statKey(ref)}`] = 1
      if (b.new) inc[`devices.${/mobile/i.test(req.get('user-agent') || '') ? 'mobile' : 'desktop'}`] = 1
    } else if (b.type === 'project' && b.slug) {
      inc[`projects.${statKey(b.slug)}`] = 1
    } else return
    await Stat.updateOne({ _id: day() }, { $inc: inc }, { upsert: true })
  } catch { /* ignore malformed beacons */ }
})

app.get('/api/stats', auth, async (req, res, next) => {
  try {
    const days = Math.min(365, Math.max(7, Number(req.query.days) || 30))
    const since = day(new Date(Date.now() - (days - 1) * 864e5))
    const [rows, chats, msgs] = await Promise.all([
      Stat.find({ _id: { $gte: since } }).lean(),
      ChatLog.find({}).sort({ at: -1 }).limit(100).lean(),
      Message.find({ createdAt: { $gte: new Date(since) } }, 'createdAt').lean(),
    ])
    const series = []
    const sum = (field) => {
      const out = {}
      for (const r of rows) for (const [k, v] of Object.entries(r[field] || {})) out[k] = (out[k] || 0) + v
      return Object.entries(out).sort((a, b) => b[1] - a[1]).slice(0, 12)
    }
    const msgBy = {}
    for (const m of msgs) { const k = day(new Date(m.createdAt)); msgBy[k] = (msgBy[k] || 0) + 1 }
    for (let i = days - 1; i >= 0; i--) {
      const k = day(new Date(Date.now() - i * 864e5))
      const r = rows.find((x) => x._id === k) || {}
      series.push({ day: k, views: r.views || 0, visitors: r.visitors || 0, chats: r.chats || 0, messages: msgBy[k] || 0 })
    }
    res.set('Cache-Control', 'no-store')
    res.json({
      days, series,
      totals: series.reduce((a, d) => ({ views: a.views + d.views, visitors: a.visitors + d.visitors, chats: a.chats + d.chats, messages: a.messages + d.messages }), { views: 0, visitors: 0, chats: 0, messages: 0 }),
      pages: sum('paths'), projects: sum('projects'), refs: sum('refs'), devices: sum('devices'),
      questions: chats.map((c) => ({ q: c.q, at: c.at })),
    })
  } catch (e) { next(e) }
})

async function logQuestion(q) {
  try {
    await Promise.all([ChatLog.create({ q: String(q).slice(0, 300) }), Stat.updateOne({ _id: day() }, { $inc: { chats: 1 } }, { upsert: true })])
    const extra = await ChatLog.countDocuments()
    if (extra > 300) {
      const old = await ChatLog.find({}, '_id').sort({ at: 1 }).limit(extra - 300).lean()
      await ChatLog.deleteMany({ _id: { $in: old.map((o) => o._id) } })
    }
  } catch { /* stats are best-effort */ }
}

app.post('/api/chat', chatLimit, async (req, res, next) => {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : []
    const clean = messages
      .filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim())
      .slice(-16)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }))
    if (!clean.length || clean.at(-1).role !== 'user') return res.status(400).json({ error: 'Send a question' })
    logQuestion(clean.at(-1).content)
    const data = { ...(await getAll()), blogs: await blogsForChat() }

    if (!req.body?.stream) return res.json(await answerChat(clean, data))

    // Stream plain text as it is generated (like ChatGPT).
    res.status(200)
    res.set({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' })
    res.flushHeaders?.()
    const ctrl = new AbortController()
    res.on('close', () => { if (!res.writableEnded) ctrl.abort() })
    await streamChat(clean, data, (t) => res.write(t), ctrl.signal)
    res.end()
  } catch (e) {
    if (res.headersSent) return res.end()
    next(e)
  }
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || 'Server error' })
})

connect()
  .then(() => {
    app.listen(PORT, () => console.log(`API listening on ${PORT}`))
    setInterval(collectGarbage, 6 * 60 * 60 * 1000)
  })
  .catch((e) => {
    console.error('Startup failed:', e)
    process.exit(1)
  })
