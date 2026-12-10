'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SectionHeading, Reveal } from './effects'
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
    <section id="blog" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="WRITING" title="From the" accent="Blog" sub="Notes on healthcare AI, research and building things." />
        <Reveal><BlogCard post={first} color={colorFor(first, 0)} wide /></Reveal>
        {rest.length > 0 && (
          <div className="mt-5 grid sm:grid-cols-2 gap-5">
            {rest.map((p, i) => <Reveal key={p.slug} delay={0.06 * i}><BlogCard post={p} color={colorFor(p, i + 1)} /></Reveal>)}
          </div>
        )}
        <div className="mt-10 text-center">
          <Link href="/blog" className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition">
            View all {posts.length} {posts.length === 1 ? 'post' : 'posts'} <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}
