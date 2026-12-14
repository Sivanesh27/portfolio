// Server-side metadata so link previews (WhatsApp, LinkedIn, X, Slack…) show the post, not the homepage.
const RAW_API = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '')
const API_URL = RAW_API && !/^https?:\/\//i.test(RAW_API) ? `https://${RAW_API}` : RAW_API

const abs = (u) => (!u ? '' : u.startsWith('/api/') ? API_URL + u : u)
const strip = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()

async function getPost(slug) {
  if (!API_URL) return null
  try {
    const r = await fetch(`${API_URL}/api/blogs/${encodeURIComponent(slug)}`, { next: { revalidate: 300 } })
    return r.ok ? await r.json() : null
  } catch { return null }
}

export async function generateMetadata({ params }) {
  const post = await getPost(params.slug)
  if (!post) return { title: 'Blog' }

  const title = post.title
  const description = (post.excerpt || strip(post.html)).slice(0, 200)
  const firstImg = String(post.html || '').match(/<img[^>]+src="([^"]+)"/i)?.[1]
  const image = abs(post.cover || firstImg) || '/profile.jpeg'
  const url = `/blog/${params.slug}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      publishedTime: post.date || undefined,
      tags: post.tags || undefined,
      images: [{ url: image, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default function BlogPostLayout({ children }) {
  return children
}
