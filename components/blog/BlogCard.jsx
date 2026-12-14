'use client'

import Link from 'next/link'
import { ArrowUpRight, Clock, Star, PenLine, CalendarDays } from 'lucide-react'
import { TiltCard } from '@/components/site/effects'
import { alpha } from '@/lib/theme'
import { fileUrl } from '@/lib/api'
import { formatDate } from '@/lib/blog'

export default function BlogCard({ post, color, wide = false }) {
  const c = color
  const tags = Array.isArray(post?.tags) ? post.tags : []
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
    >
      <TiltCard
        color={c}
        max={4}
        className={`gradient-border gradient-border-hover h-full overflow-hidden flex shadow-sm hover:shadow-xl transition-shadow duration-500 ${wide ? 'flex-col md:flex-row' : 'flex-col'}`}
        style={{ '--gb': `linear-gradient(135deg, ${c}, #0284C7, #0D9488)` }}
      >
        <div
          className={`relative overflow-hidden shrink-0 ${wide ? 'h-52 sm:h-60 md:h-auto md:w-1/2 md:min-h-[320px]' : 'h-44'}`}
          style={{ background: `linear-gradient(135deg, ${alpha(c, 0.25)}, ${alpha(c, 0.04)} 70%)` }}
        >
          {post.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fileUrl(post.cover)}
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transform-none"
            />
          ) : (
            <>
              <div aria-hidden className="absolute inset-0 grid-bg opacity-70" />
              <PenLine
                aria-hidden
                size={wide ? 180 : 130}
                className="absolute -right-4 -bottom-6 opacity-[0.14] transition-transform duration-700 group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transform-none"
                style={{ color: c }}
              />
            </>
          )}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-slate-900/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          {post.featured && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/90 shadow backdrop-blur-md text-amber-600">
              <Star size={11} fill="currentColor" aria-hidden /> Featured
            </span>
          )}
        </div>

        <div className={`relative flex flex-col flex-1 min-w-0 ${wide ? 'p-6 sm:p-8 md:p-10' : 'p-5 sm:p-6'}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1"><CalendarDays size={12} aria-hidden /> {formatDate(post.date)}</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-slate-300" />
            <span className="inline-flex items-center gap-1"><Clock size={12} aria-hidden /> {post.readMins || 1} min read</span>
          </div>
          <h3 className={`mt-3 font-bold tracking-tight text-slate-900 leading-snug break-words ${wide ? 'text-2xl sm:text-3xl lg:text-4xl font-black' : 'text-lg'}`}>
            {post.title}
          </h3>
          <p className={`mt-2.5 text-sm text-slate-500 leading-relaxed ${wide ? 'line-clamp-4 sm:text-base' : 'line-clamp-3'}`}>{post.excerpt}</p>
          {tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {tags.slice(0, wide ? 6 : 3).map((t) => (
                <span
                  key={t}
                  className="text-[11px] font-medium px-2.5 py-0.5 rounded-full transition-transform duration-300 group-hover:-translate-y-px"
                  style={{ color: c, background: alpha(c, 0.08), border: `1px solid ${alpha(c, 0.2)}` }}
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
          <div className="mt-auto pt-6 text-sm font-semibold inline-flex items-center gap-1.5 text-slate-600 group-hover:text-slate-900 transition-colors">
            <span className="relative">
              Read article
              <span aria-hidden className="absolute left-0 -bottom-0.5 h-px w-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" style={{ background: c }} />
            </span>
            <span
              aria-hidden
              className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              style={{ background: alpha(c, 0.1), color: c }}
            >
              <ArrowUpRight size={15} />
            </span>
          </div>
        </div>
      </TiltCard>
    </Link>
  )
}
