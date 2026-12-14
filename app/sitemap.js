import { SITE_URL, SERVER_API_URL } from '@/lib/site'

// Rebuilt at most once an hour so new blog posts show up without a redeploy.
export const revalidate = 3600

const validDate = (d) => {
  const t = d ? new Date(d) : null
  return t && !isNaN(t) ? t : undefined
}

/** Published posts from the backend. Never throws: an API outage just leaves blogs out. */
async function publishedPosts() {
  if (!SERVER_API_URL) return []
  try {
    const r = await fetch(`${SERVER_API_URL}/api/blogs`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    })
    if (!r.ok) return []
    const posts = await r.json()
    return Array.isArray(posts) ? posts.filter((p) => p && p.slug && p.published !== false) : []
  } catch {
    return []
  }
}

export default async function sitemap() {
  const posts = await publishedPosts()
  const latestPost = posts.map((p) => validDate(p.updatedAt || p.date)).filter(Boolean).sort((a, b) => b - a)[0]

  const pages = [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/blog`, lastModified: latestPost, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/resume`, changeFrequency: 'monthly', priority: 0.7 },
  ]

  const seen = new Set(pages.map((p) => p.url))
  for (const p of posts) {
    const url = `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`
    if (seen.has(url)) continue
    seen.add(url)
    pages.push({ url, lastModified: validDate(p.updatedAt || p.date), changeFrequency: 'monthly', priority: 0.6 })
  }
  return pages
}
