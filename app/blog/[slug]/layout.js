// Server-side metadata so link previews (WhatsApp, LinkedIn, X, Slack…) show the post, not the homepage.
import { SERVER_API_URL as API_URL, serverGet } from '@/lib/site'

const abs = (u) => (!u ? '' : u.startsWith('/api/') ? API_URL + u : u)
const strip = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()

// Same request as page.js, so Next.js de-duplicates it.
const getPost = async (slug) => (await serverGet(`/api/blogs/${encodeURIComponent(slug)}`)).data

export async function generateMetadata({ params }) {
  const post = await getPost(params.slug)
  if (!post) return { title: 'Blog' }

  const title = post.title
  const description = (post.excerpt || strip(post.html)).slice(0, 200)
  const firstImg = String(post.html || '').match(/<img[^>]+src="([^"]+)"/i)?.[1]
  const og = `/og?${new URLSearchParams({ title, tag: 'Blog', sub: (post.tags || []).slice(0, 4).join(' · ') })}`
  const image = abs(post.cover || firstImg) || og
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
      modifiedTime: post.updatedAt || undefined,
      authors: ['Sivaneshakumar KS'],
      tags: post.tags || undefined,
      images: [{ url: image, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default function BlogPostLayout({ children }) {
  return children
}
