import { notFound } from 'next/navigation'
import BlogPostView from '@/components/blog/BlogPostView'
import { serverGet, SITE_URL } from '@/lib/site'

// Server-render the post so its text is in the HTML; unknown slugs get a real 404.
export default async function BlogPostPage({ params }) {
  const { status, data: post } = await serverGet(`/api/blogs/${encodeURIComponent(params.slug)}`)
  if (status === 404) notFound()

  const ld = post && {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || undefined,
    datePublished: post.date || undefined,
    dateModified: post.updatedAt || post.date || undefined,
    keywords: post.tags?.length ? post.tags.join(', ') : undefined,
    mainEntityOfPage: `${SITE_URL}/blog/${encodeURIComponent(params.slug)}`,
    author: { '@type': 'Person', name: 'Sivaneshakumar KS', url: SITE_URL },
  }

  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />}
      <BlogPostView slug={params.slug} initialPost={post} />
    </>
  )
}
