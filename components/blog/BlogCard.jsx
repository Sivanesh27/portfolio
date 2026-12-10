'use client'

import Link from 'next/link'
import { ArrowUpRight, Clock, Star, PenLine } from 'lucide-react'
import { TiltCard } from '@/components/site/effects'
import { alpha } from '@/lib/theme'
import { fileUrl } from '@/lib/api'
import { formatDate } from '@/lib/blog'

export default function BlogCard({ post, color, wide = false }) {
  const c = color
  return (
    <Link href={`/blog/${post.slug}`} className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-2xl">
      <TiltCard color={c} max={4} className={`h-full overflow-hidden flex ${wide ? 'flex-col md:flex-row' : 'flex-col'}`}>
        <div
          className={`relative overflow-hidden shrink-0 ${wide ? 'h-52 md:h-auto md:w-1/2 md:min-h-[300px]' : 'h-44'}`}
          style={{ background: `linear-gradient(135deg, ${alpha(c, 0.25)}, ${alpha(c, 0.04)} 70%)` }}
        >
          {post.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fileUrl(post.cover)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          ) : (
            <>
              <div aria-hidden className="absolute inset-0 grid-bg opacity-70" />
              <PenLine aria-hidden size={wide ? 180 : 130} className="absolute -right-4 -bottom-6 opacity-[0.14] group-hover:scale-110 transition duration-700" style={{ color: c }} />
            </>
          )}
          {post.featured && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-full bg-white/85 shadow backdrop-blur-md text-amber-600">
              <Star size={11} fill="currentColor" /> Featured
            </span>
          )}
        </div>

        <div className={`relative flex flex-col flex-1 ${wide ? 'p-6 sm:p-8' : 'p-5'}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
            <span>{formatDate(post.date)}</span>
            <span className="inline-flex items-center gap-1"><Clock size={12} /> {post.readMins || 1} min read</span>
          </div>
          <h3 className={`mt-2 font-bold text-slate-900 leading-snug ${wide ? 'text-2xl sm:text-3xl font-black' : 'text-lg'}`}>{post.title}</h3>
          <p className={`mt-2.5 text-sm text-slate-500 leading-relaxed ${wide ? 'line-clamp-4 sm:text-base' : 'line-clamp-3'}`}>{post.excerpt}</p>
          {post.tags?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.slice(0, wide ? 6 : 3).map((t) => (
                <span key={t} className="text-[11px] px-2 py-0.5 rounded-md" style={{ color: c, background: alpha(c, 0.08), border: `1px solid ${alpha(c, 0.2)}` }}>{t}</span>
              ))}
            </div>
          )}
          <div className="mt-auto pt-5 text-sm inline-flex items-center gap-1 text-slate-600 group-hover:text-slate-900 transition">
            Read article <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>
      </TiltCard>
    </Link>
  )
}
