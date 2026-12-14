'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Loader2, PenLine } from 'lucide-react'
import { usePortfolio, resumeHref } from '@/lib/api'
import { useBlogs } from '@/lib/blog'
import { colorFor } from '@/lib/theme'
import { ScrollProgress, Reveal, PageBackdrop } from '@/components/site/effects'
import { NeuralConstellation, ECGDivider } from '@/components/site/bio'
import Navbar from '@/components/site/Navbar'
import { Footer } from '@/components/site/Sections'
import ChatWidget from '@/components/site/ChatWidget'
import BlogCard from '@/components/blog/BlogCard'

export default function BlogIndex() {
  const { data } = usePortfolio()
  const [chat, setChat] = useState(false)
  const posts = useBlogs()
  const p = data.profile || {}
  const [tag, setTag] = useState('All')
  const [q, setQ] = useState('')

  useEffect(() => { document.title = `Blog · ${p.name || 'Portfolio'}` }, [p.name])

  const items = useMemo(() => (posts || []).map((x, i) => ({ ...x, _c: colorFor(x, i) })), [posts])
  const tags = useMemo(() => ['All', ...Array.from(new Set(items.flatMap((x) => x.tags || [])))], [items])
  const shown = items.filter(
    (x) => (tag === 'All' || x.tags?.includes(tag)) && (!q || `${x.title} ${x.excerpt} ${(x.tags || []).join(' ')}`.toLowerCase().includes(q.toLowerCase())),
  )

  return (
    <main className="relative min-h-screen text-slate-900 overflow-x-clip">
      <PageBackdrop />
      <ScrollProgress />
      <Navbar name={p.name} resumeUrl={resumeHref(data)} />

      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[420px] grid-bg opacity-60 [mask-image:linear-gradient(180deg,black,transparent)]" />
        <div aria-hidden className="absolute left-1/2 top-24 -translate-x-1/2 w-[640px] max-w-full h-[300px] rounded-full bg-indigo-100/70 blur-[110px]" />
        <div aria-hidden className="absolute inset-x-0 top-16 flex justify-center pointer-events-none"><NeuralConstellation className="w-[min(560px,100vw)] h-[440px] opacity-40" /></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto">
            <div className="text-[11px] tracking-[0.32em] text-indigo-600 font-semibold mb-4">WRITING</div>
            <h1 className="font-black leading-[0.95] tracking-tight" style={{ fontSize: 'clamp(40px, 7vw, 76px)' }}>
              <span className="text-slate-900">The </span><span className="text-gradient">Blog</span>
            </h1>
            <p className="mt-4 text-slate-500">Ideas, research notes and build logs.</p>
          </Reveal>

          <Reveal className="mt-10 flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar flex-1">
              <div className="flex gap-2 w-max">
                {tags.map((t) => (
                  <button key={t} onClick={() => setTag(t)} className={`relative px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${tag === t ? 'text-white font-semibold' : 'text-slate-500 hover:text-slate-900 glass'}`}>
                    {tag === t && <motion.span layoutId="blog-tag" className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-600 to-teal-600" />}
                    <span className="relative">{t}</span>
                  </button>
                ))}
              </div>
            </div>
            <label className="relative sm:w-72">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search posts" className="w-full pl-10 pr-4 py-2.5 rounded-full glass text-[16px] sm:text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
            </label>
          </Reveal>

          <div className="mt-10">
            {posts === null ? (
              <div className="py-24 grid place-items-center text-indigo-600"><Loader2 className="animate-spin" /></div>
            ) : shown.length === 0 ? (
              <div className="py-24 text-center text-slate-500">
                <PenLine className="mx-auto mb-3 text-slate-300" size={36} />
                {items.length ? 'No posts match that filter.' : 'No posts yet. Check back soon.'}
              </div>
            ) : (
              <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {shown.map((x, i) => {
                    const wide = i === 0 && tag === 'All' && !q && shown.length > 2
                    return (
                      <motion.div
                        key={x.slug}
                        layout
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className={wide ? 'sm:col-span-2 lg:col-span-3' : ''}
                      >
                        <BlogCard post={x} color={x._c} wide={wide} />
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </section>
      <ECGDivider label="Thanks for reading" />
      <Footer name={p.name} />
      <ChatWidget open={chat} setOpen={setChat} profile={p} />
    </main>
  )
}
