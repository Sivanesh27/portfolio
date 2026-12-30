'use client'

import { useEffect, useState } from 'react'
import { track } from '@/lib/track'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ExternalLink, Github, FileText, Target, Wrench, TrendingUp, Lightbulb, Layers, PlayCircle } from 'lucide-react'
import { usePortfolio, resumeHref, fileUrl } from '@/lib/api'
import { colorFor, alpha, iconFor } from '@/lib/theme'
import { findProject, projectSlug } from '@/lib/projects'
import { ScrollProgress, PageBackdrop, Reveal } from '@/components/site/effects'
import Navbar from '@/components/site/Navbar'
import { Footer } from '@/components/site/Sections'
import ChatWidget from '@/components/site/ChatWidget'

const paras = (t) => String(t || '').split(/\n+/).map((s) => s.trim()).filter(Boolean)
const list = (a) => (Array.isArray(a) ? a.filter(Boolean) : [])

/** YouTube / Vimeo / Loom → embeddable URL; direct video files → { file }. */
function videoEmbed(url = '') {
  const u = String(url).trim()
  if (!u) return null
  let m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
  if (m) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0` }
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (m) return { src: `https://player.vimeo.com/video/${m[1]}` }
  m = u.match(/loom\.com\/(?:share|embed)\/([\w]+)/)
  if (m) return { src: `https://www.loom.com/embed/${m[1]}` }
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(u) || u.startsWith('/api/files/')) return { file: fileUrl(u) }
  return null
}

function Block({ icon: Icon, title, color, children }) {
  return (
    <Reveal>
      <section className="grid md:grid-cols-[220px_1fr] gap-3 md:gap-10 py-10 border-t border-slate-200/80">
        <h2 className="flex items-center gap-2.5 text-sm font-bold uppercase tracking-[0.2em] text-slate-500 md:pt-1">
          <span className="grid place-items-center w-8 h-8 rounded-lg" style={{ background: alpha(color, 0.12), color }}><Icon size={16} /></span>
          {title}
        </h2>
        <div className="text-slate-700 text-[17px] leading-relaxed space-y-4 min-w-0">{children}</div>
      </section>
    </Reveal>
  )
}

export default function CaseStudyView({ slug, initialData = null }) {
  const { data } = usePortfolio(initialData)
  const [chat, setChat] = useState(false)
  const p = data.profile || {}
  const found = findProject(data.projects, slug)
  const foundName = found?.project?.name
  useEffect(() => { if (foundName) track({ type: 'project', slug }) }, [foundName, slug])

  if (!found) {
    return (
      <main className="min-h-screen grid place-items-center px-6 text-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Project not found</h1>
          <Link href="/#projects" className="mt-4 inline-flex items-center gap-2 text-indigo-600 font-medium"><ArrowLeft size={16} /> All projects</Link>
        </div>
      </main>
    )
  }

  const { project: x, index, prev, next } = found
  const color = colorFor(x, index)
  const Icon = iconFor(x)
  const images = list(x.images)
  const video = videoEmbed(x.video)
  const problem = paras(x.problem).length ? paras(x.problem) : paras(x.description)
  const approach = paras(x.approach).length ? paras(x.approach) : paras(x.details)
  const resultParas = paras(x.results)
  const highlights = list(x.highlights)
  const learnings = paras(x.learnings)
  const links = [
    x.demo && { href: x.demo, label: 'Live demo', icon: ExternalLink, primary: true },
    x.github && { href: x.github, label: 'Source code', icon: Github },
    x.paper && { href: x.paper, label: 'Paper', icon: FileText },
  ].filter(Boolean)

  return (
    <main id="main" className="relative min-h-screen text-slate-900 overflow-x-clip">
      <PageBackdrop />
      <ScrollProgress />
      <Navbar name={p.name} resumeUrl={resumeHref(data)} />

      <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition">
          <ArrowLeft size={15} /> All projects
        </Link>

        {/* Header */}
        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="text-[11px] uppercase tracking-[0.25em] text-slate-500">Case study</span>
            {x.category && <span className="px-2.5 py-1 rounded-full" style={{ background: alpha(color, 0.1), color }}>{x.category}</span>}
            {x.badge && <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">{x.badge}</span>}
          </div>
          <h1 className="mt-4 font-black tracking-tight leading-[1.02] text-balance" style={{ fontSize: 'clamp(36px, 7vw, 72px)' }}>{x.name}</h1>
          {x.subtitle && <p className="mt-4 text-lg sm:text-xl text-slate-600 max-w-3xl">{x.subtitle}</p>}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer"
                className={l.primary ? 'btn-gradient shine inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm' : 'glass inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-slate-800 hover:bg-white transition'}>
                <l.icon size={15} /> {l.label}
              </a>
            ))}
          </div>

          {/* Key facts */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {x.metric && (
              <div className="glass rounded-2xl p-4">
                <div className="text-3xl font-black" style={{ color }}>{x.metric}</div>
                <div className="text-xs text-slate-500 mt-1">{x.metricLabel || 'Key result'}</div>
              </div>
            )}
            {list(x.tech).length > 0 && (
              <div className="glass rounded-2xl p-4 col-span-2 sm:col-span-2">
                <div className="text-xs text-slate-500 mb-2">Built with</div>
                <div className="flex flex-wrap gap-1.5">
                  {list(x.tech).map((t) => <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">{t}</span>)}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Hero media */}
        <Reveal className="mt-10">
          {video ? (
            <div className="relative aspect-video rounded-3xl overflow-hidden bg-slate-900 shadow-xl">
              {video.src
                ? <iframe src={video.src} title={`${x.name} demo video`} className="absolute inset-0 w-full h-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
                : <video src={video.file} controls playsInline preload="metadata" className="absolute inset-0 w-full h-full object-contain" />}
            </div>
          ) : images.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fileUrl(images[0])} alt={`${x.name} screenshot`} className="w-full rounded-3xl border border-slate-200 shadow-xl bg-white" />
          ) : (
            <div className="relative h-56 sm:h-72 rounded-3xl overflow-hidden border border-slate-200" style={{ background: `linear-gradient(135deg, ${alpha(color, 0.25)}, ${alpha(color, 0.04)})` }}>
              <div aria-hidden className="absolute inset-0 grid-bg" />
              <Icon aria-hidden size={260} className="absolute -right-8 -bottom-14 opacity-20" style={{ color }} />
            </div>
          )}
        </Reveal>

        <div className="mt-8">
          {problem.length > 0 && (
            <Block icon={Target} title="The problem" color={color}>{problem.map((t, i) => <p key={i}>{t}</p>)}</Block>
          )}
          {approach.length > 0 && (
            <Block icon={Wrench} title="My approach" color={color}>{approach.map((t, i) => <p key={i}>{t}</p>)}</Block>
          )}
          {(resultParas.length > 0 || highlights.length > 0) && (
            <Block icon={TrendingUp} title="Results" color={color}>
              {resultParas.map((t, i) => <p key={i}>{t}</p>)}
              {highlights.length > 0 && (
                <ul className="space-y-2.5">
                  {highlights.map((h, i) => (
                    <li key={i} className="flex gap-3">
                      <span aria-hidden className="mt-2.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Block>
          )}
          {learnings.length > 0 && (
            <Block icon={Lightbulb} title="What I'd improve" color={color}>{learnings.map((t, i) => <p key={i}>{t}</p>)}</Block>
          )}
          {(video ? images : images.slice(1)).length > 0 && (
            <Block icon={video ? PlayCircle : Layers} title="Gallery" color={color}>
              <div className="grid sm:grid-cols-2 gap-4">
                {(video ? images : images.slice(1)).map((src, i) => (
                  <a key={i} href={fileUrl(src)} target="_blank" rel="noopener noreferrer" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fileUrl(src)} alt={`${x.name} screenshot ${i + 2}`} loading="lazy" className="w-full rounded-2xl border border-slate-200 bg-white hover:shadow-lg transition" />
                  </a>
                ))}
              </div>
            </Block>
          )}
        </div>

        {/* Prev / next */}
        <nav className="mt-12 grid sm:grid-cols-2 gap-3" aria-label="More projects">
          {prev ? (
            <Link href={`/projects/${projectSlug(prev)}`} className="glass rounded-2xl p-5 group hover:bg-white transition">
              <div className="text-xs text-slate-400 inline-flex items-center gap-1"><ArrowLeft size={12} /> Previous</div>
              <div className="mt-1 font-bold text-slate-900 group-hover:text-indigo-600 transition">{prev.name}</div>
            </Link>
          ) : <span />}
          {next && (
            <Link href={`/projects/${projectSlug(next)}`} className="glass rounded-2xl p-5 text-right group hover:bg-white transition">
              <div className="text-xs text-slate-400 inline-flex items-center gap-1">Next <ArrowRight size={12} /></div>
              <div className="mt-1 font-bold text-slate-900 group-hover:text-indigo-600 transition">{next.name}</div>
            </Link>
          )}
        </nav>

        <div className="mt-12 text-center">
          <p className="text-slate-600">Want to talk about this project?</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/#contact" className="btn-gradient shine inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm">Get in touch</Link>
            <button type="button" onClick={() => setChat(true)} className="glass inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-slate-800">Ask my AI about it</button>
          </div>
        </div>
      </article>

      <Footer name={p.name} />
      <ChatWidget open={chat} setOpen={setChat} profile={p} />
    </main>
  )
}
