'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SectionHeading, Reveal, Stagger, StaggerItem, Aurora, Magnetic } from './effects'
import BlogCard from '@/components/blog/BlogCard'
import { colorFor } from '@/lib/theme'
import { useBlogs } from '@/lib/blog'

/** Home page: featured posts only (or the latest few if none are featured). */
export default function BlogSection() {
  const posts = useBlogs()
  if (!posts?.length) return null
  const featured = posts.filter((p) => p.featured)
  const show = (featured.length ? featured : posts).slice(0, 3)
  const [first, ...rest] = show

  return (
    <section id="blog" className="relative isolate overflow-hidden py-20 md:py-28">
      <Aurora className="opacity-40" />
      <div aria-hidden className="absolute inset-0 dot-bg opacity-60 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading
          eyebrow="Writing"
          title="From the"
          highlight="Blog"
          subtitle="Notes on healthcare AI, research and building things."
        />

        <Reveal>
          <BlogCard post={first} color={colorFor(first, 0)} wide />
        </Reveal>

        {rest.length > 0 && (
          <Stagger className="mt-6 grid sm:grid-cols-2 gap-6" gap={0.1}>
            {rest.map((p, i) => (
              <StaggerItem key={p.slug} className="h-full">
                <BlogCard post={p} color={colorFor(p, i + 1)} />
              </StaggerItem>
            ))}
          </Stagger>
        )}

        <Reveal delay={0.1} className="mt-12 text-center">
          <Magnetic>
            <Link
              href="/blog"
              className="btn-gradient shine inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold"
            >
              View all {posts.length} {posts.length === 1 ? 'post' : 'posts'} <ArrowRight size={15} aria-hidden />
            </Link>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  )
}
