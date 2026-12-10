'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Clock, Calendar, Loader2, Share2 } from 'lucide-react'
import { usePortfolio, resumeHref, fileUrl, API_URL } from '@/lib/api'
import { useBlog, useBlogs, formatDate } from '@/lib/blog'
import { colorFor, alpha } from '@/lib/theme'
import { ScrollProgress, Reveal } from '@/components/site/effects'
import Navbar from '@/components/site/Navbar'
import { Footer } from '@/components/site/Sections'
import ChatWidget from '@/components/site/ChatWidget'
import BlogCard from '@/components/blog/BlogCard'

// Stored images use "/api/files/<id>"; point them at the API host.
const withApiUrls = (html) => String(html || '').replace(/(src=")(\/api\/files\/)/g, `$1${API_URL}$2`)

export default function BlogPost({ params }) {
  const { slug } = params
  const { data } = usePortfolio()
  const [chat, setChat] = useState(false)
  const { post, error } = useBlog(slug)
  const all = useBlogs()
  const p = data.profile || {}
  const c = post ? colorFor(post, 0) : '#4F46E5'

  useEffect(() => { if (post) document.title = `${post.title} · ${p.name || 'Blog'}` }, [post, p.name])

  const share = async () => {
    const url = window.location.href
    try { if (navigator.share) await navigator.share({ title: post.title, url }); else await navigator.clipboard.writeText(url) } catch {}
  }

  const more = (all || []).filter((x) => x.slug !== slug).slice(0, 3)

  return (
    <main className="relative min-h-screen bg-[#FAFAF8] text-slate-900 overflow-x-clip">
      <ScrollProgress />
      <Navbar name={p.name} resumeUrl={resumeHref(data)} />

      {!post ? (
        <div className="min-h-[70vh] grid place-items-center px-4 text-center">
          {error ? (
            <div><p className="text-slate-500 mb-4">{error}</p><Link href="/blog" className="text-indigo-600 underline">Back to the blog</Link></div>
          ) : <Loader2 className="animate-spin text-indigo-600" />}
        </div>
      ) : (
        <article className="relative pt-28 md:pt-36 pb-16">
          <div aria-hidden className="absolute inset-x-0 top-0 h-[480px] [mask-image:linear-gradient(180deg,black,transparent)]" style={{ background: `radial-gradient(60% 60% at 50% 0%, ${alpha(c, 0.18)}, transparent)` }} />
          <div aria-hidden className="absolute inset-x-0 top-0 h-[420px] grid-bg opacity-50 [mask-image:linear-gradient(180deg,black,transparent)]" />

          <div className="relative max-w-3xl mx-auto px-4 sm:px-6">
            <Reveal>
              <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition"><ArrowLeft size={15} /> All posts</Link>
              {post.tags?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {post.tags.map((t) => <span key={t} className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ color: c, background: alpha(c, 0.1), border: `1px solid ${alpha(c, 0.25)}` }}>{t}</span>)}
                </div>
              )}
              <h1 className="mt-4 font-black tracking-tight leading-[1.08] text-slate-900" style={{ fontSize: 'clamp(32px, 5.5vw, 54px)' }}>{post.title}</h1>
              {post.excerpt && <p className="mt-4 text-lg text-slate-500 leading-relaxed">{post.excerpt}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 pb-6 border-b border-slate-200">
                <span className="inline-flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.photo && <img src={fileUrl(p.photo)} alt="" className="w-8 h-8 rounded-full object-cover object-top" />}
                  <span className="font-semibold text-slate-900">{p.name}</span>
                </span>
                <span className="inline-flex items-center gap-1.5"><Calendar size={14} /> {formatDate(post.date)}</span>
                <span className="inline-flex items-center gap-1.5"><Clock size={14} /> {post.readMins || 1} min read</span>
                <button onClick={share} className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass hover:bg-slate-100 transition text-slate-600"><Share2 size={14} /> Share</button>
              </div>
            </Reveal>

            {post.cover && !post.html?.includes(post.cover) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fileUrl(post.cover)} alt="" className="mt-8 w-full rounded-2xl border border-slate-200 shadow-xl" />
            )}

            <div className="blog-content mt-10" dangerouslySetInnerHTML={{ __html: withApiUrls(post.html) }} />
          </div>

          {more.length > 0 && (
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 mt-24">
              <h2 className="text-2xl font-black mb-6">Keep reading</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {more.map((x, i) => <BlogCard key={x.slug} post={x} color={colorFor(x, i + 1)} />)}
              </div>
            </div>
          )}
        </article>
      )}
      <Footer name={p.name} />
      <ChatWidget open={chat} setOpen={setChat} profile={p} />
    </main>
  )
}
