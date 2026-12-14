import { SITE_URL, SERVER_API_URL } from '@/lib/site'

// Rebuilt at most once an hour so new blog posts and edits show up without a redeploy.
export const revalidate = 3600

// Only real routes exist here: projects, publications, experience and achievements are
// sections of the homepage (no pages of their own), so they are covered by "/".

const validDate = (d) => {
  const t = d ? new Date(d) : null
  return t && !isNaN(t) ? t : undefined
}
const newest = (...dates) => dates.filter(Boolean).sort((a, b) => b - a)[0]

/** GET JSON from the backend. Never throws: an API outage just yields null. */
async function getJson(path) {
  if (!SERVER_API_URL) return null
  try {
    const r = await fetch(`${SERVER_API_URL}${path}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) })
    return r.ok ? await r.json() : null
  } catch {
    return null
  }
}

export default async function sitemap() {
  const [rawPosts, meta] = await Promise.all([getJson('/api/blogs'), getJson('/api/sitemap-meta')])
  const posts = Array.isArray(rawPosts) ? rawPosts.filter((p) => p && p.slug && p.published !== false) : []

  // lastmod comes only from real edit timestamps stored in the database; omitted when unknown.
  const postDate = (p) => validDate(p.updatedAt || p.date)
  const latestPost = newest(...posts.map(postDate))
  const portfolio = validDate(meta?.portfolio)
  const resume = validDate(meta?.resume)

  const pages = [
    { url: `${SITE_URL}/`, lastModified: newest(portfolio, latestPost) }, // homepage also lists recent posts
    { url: `${SITE_URL}/blog`, lastModified: latestPost },
    { url: `${SITE_URL}/resume`, lastModified: newest(resume, portfolio) }, // built from portfolio data
  ]

  const seen = new Set(pages.map((p) => p.url))
  for (const p of posts) {
    const url = `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`
    if (seen.has(url)) continue
    seen.add(url)
    pages.push({ url, lastModified: postDate(p) })
  }
  return pages
}
