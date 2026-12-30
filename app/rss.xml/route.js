import { serverGet, SITE_URL } from '@/lib/site'

export const revalidate = 3600

const esc = (s) => String(s || '').replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]))

export async function GET() {
  const { data } = await serverGet('/api/blogs', 3600)
  const posts = (Array.isArray(data) ? data : []).filter((p) => p && p.slug && p.published !== false)
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0, 50)
  const items = posts.map((p) => {
    const url = `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`
    return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${p.date ? `<pubDate>${new Date(p.date).toUTCString()}</pubDate>` : ''}<description>${esc(p.excerpt)}</description>${(p.tags || []).map((t) => `<category>${esc(t)}</category>`).join('')}</item>`
  }).join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Sivaneshakumar KS — Blog</title><link>${SITE_URL}/blog</link><atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/><description>Healthcare AI, biomedical engineering and full-stack build notes.</description><language>en</language>${posts[0]?.date ? `<lastBuildDate>${new Date(posts[0].updatedAt || posts[0].date).toUTCString()}</lastBuildDate>` : ''}${items}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
}
