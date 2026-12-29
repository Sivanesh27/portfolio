import BlogIndex from '@/components/blog/BlogIndex'
import { serverGet } from '@/lib/site'

// Server-render the post list so crawlers see every post link without running JS.
export const revalidate = 300

export default async function BlogPage() {
  const { data } = await serverGet('/api/blogs')
  return <BlogIndex initialPosts={Array.isArray(data) ? data : null} />
}
