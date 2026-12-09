'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GraduationCap, MapPin, ChevronDown, BookOpen, ExternalLink, Users, Feather, Mail, Phone, Linkedin, Github,
  Copy, Check, ArrowUp, Briefcase, Sparkles,
} from 'lucide-react'
import { TiltCard, SectionHeading, Reveal, Counter } from './effects'
import { colorFor, alpha, awardIcon } from '@/lib/theme'

const list = (a) => (Array.isArray(a) ? a : [])

/* ------------------------------------------------------------------ About */
export function About({ profile = {}, stats = [], education = [] }) {
  return (
    <section id="about" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="ABOUT ME" title="Engineering" accent="healthcare intelligence" />

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
          <Reveal>
            <TiltCard color="#22D3EE" max={3} className="p-6 sm:p-8 h-full">
              <p className="relative text-white/75 leading-[1.85] text-[15px] sm:text-base">{profile.about}</p>
              <div className="relative mt-6 flex flex-wrap gap-2 text-xs">
                {profile.location && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.07] text-white/60"><MapPin size={12} />{profile.location}</span>}
                {profile.availability && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-400/[0.08] border border-emerald-400/20 text-emerald-300"><Sparkles size={12} />{profile.availability}</span>}
                {profile.languages && <span className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.07] text-white/60">{profile.languages}</span>}
              </div>
            </TiltCard>
          </Reveal>

          <div className="grid gap-4">
            {list(education).map((e, i) => (
              <Reveal key={e.institution + i} delay={0.08 * i}>
                <TiltCard color={colorFor(e, i + 1)} max={4} className="p-5 sm:p-6">
                  <div className="relative flex gap-4">
                    <span className="w-11 h-11 shrink-0 rounded-xl grid place-items-center" style={{ background: alpha(colorFor(e, i + 1), 0.12), color: colorFor(e, i + 1) }}>
                      <GraduationCap size={20} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs text-white/40">{e.period}</div>
                      <h3 className="font-bold text-white leading-snug">{e.institution}</h3>
                      <p className="text-sm text-white/60">{e.degree}</p>
                      {e.score && <p className="text-sm font-semibold mt-1.5" style={{ color: colorFor(e, i + 1) }}>{e.score}</p>}
                      {list(e.details).map((d) => <p key={d} className="text-xs text-white/50 mt-1">{d}</p>)}
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {list(stats).map((s, i) => {
            const c = colorFor(s, i)
            return (
              <Reveal key={s.label + i} delay={0.05 * i}>
                <TiltCard color={c} className="p-4 sm:p-5 h-full">
                  <div className="relative text-2xl sm:text-3xl font-black" style={{ color: c }}><Counter value={s.value} suffix={s.suffix} /></div>
                  <div className="relative text-xs sm:text-sm font-semibold text-white/80 mt-1">{s.label}</div>
                  <div className="relative text-[11px] text-white/40 mt-0.5">{s.sublabel}</div>
                </TiltCard>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- Experience */
export function Experience({ experience = [] }) {
  const [open, setOpen] = useState(0)
  return (
    <section id="experience" className="relative py-20 md:py-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="WHERE I'VE WORKED" title="Experience" />
        <div className="relative">
          <div aria-hidden className="absolute left-[19px] sm:left-[23px] top-2 bottom-2 w-px bg-gradient-to-b from-cyan-400 via-violet-500 to-transparent" />
          <div className="space-y-4">
            {list(experience).map((e, i) => {
              const c = colorFor(e, i)
              const isOpen = open === i
              return (
                <Reveal key={e.company + i} delay={0.06 * i} className="relative pl-12 sm:pl-16">
                  <span aria-hidden className="absolute left-[11px] sm:left-[15px] top-6 w-[17px] h-[17px] rounded-full border-[3px] bg-[#0B0F19]" style={{ borderColor: c, boxShadow: `0 0 18px ${alpha(c, 0.7)}` }} />
                  <TiltCard color={c} max={2} className="overflow-hidden">
                    <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="relative w-full text-left p-5 sm:p-6 flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-white/45">
                          <span>{e.period}</span>
                          {e.type && <span className="px-2 py-0.5 rounded-full" style={{ color: c, background: alpha(c, 0.1) }}>{e.type}</span>}
                          {i === 0 && /present/i.test(e.period) && <span className="px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-300">Current</span>}
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-white">{e.role}</h3>
                        <p className="text-sm font-medium" style={{ color: c }}>
                          <Briefcase size={13} className="inline -mt-0.5 mr-1" />{e.company}
                          {e.location && <span className="text-white/40 font-normal"> · {e.location}</span>}
                        </p>
                      </div>
                      <ChevronDown size={18} className={`mt-1 shrink-0 text-white/40 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && list(e.points).length > 0 && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="relative overflow-hidden px-5 sm:px-6">
                          <ul className="pb-5 space-y-2">
                            {list(e.points).map((pt, j) => (
                              <li key={j} className="flex gap-2.5 text-sm text-white/65 leading-relaxed">
                                <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c }} />{pt}
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </TiltCard>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- Research */
const STATUS_COLOR = { published: '#34D399', accepted: '#22D3EE', registered: '#F59E0B' }

export function Research({ publications = [] }) {
  return (
    <section id="research" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="RESEARCH OUTPUT" title="Publications" accent="& IP" />
        <div className="grid md:grid-cols-2 gap-4">
          {list(publications).map((p, i) => {
            const c = colorFor(p, i)
            const sc = STATUS_COLOR[String(p.status).toLowerCase()] || c
            const Wrap = p.link ? 'a' : 'div'
            return (
              <Reveal key={p.title + i} delay={0.05 * (i % 2)}>
                <Wrap {...(p.link ? { href: p.link, target: '_blank', rel: 'noopener noreferrer' } : {})} className="block h-full">
                  <TiltCard color={c} max={3} className="p-5 sm:p-6 h-full">
                    <div className="relative flex items-start gap-4">
                      <span className="w-10 h-10 shrink-0 rounded-xl grid place-items-center" style={{ background: alpha(c, 0.12), color: c }}><BookOpen size={18} /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
                          <span className="px-2 py-0.5 rounded-full font-semibold" style={{ color: sc, background: alpha(sc, 0.12) }}>{p.status}</span>
                          <span className="text-white/40">{p.year}</span>
                        </div>
                        <h3 className="font-semibold text-white leading-snug">{p.title}</h3>
                        <p className="text-sm text-white/50 mt-1">{p.venue}</p>
                      </div>
                      {p.link && <ExternalLink size={16} className="shrink-0 text-white/30 group-hover:text-white transition" />}
                    </div>
                  </TiltCard>
                </Wrap>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Skills */
export function Skills({ skills = [] }) {
  const all = list(skills).flatMap((g) => list(g.items))
  return (
    <section id="skills" className="relative py-20 md:py-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="TOOLBOX" title="Tech" accent="Stack" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list(skills).map((g, i) => {
            const c = colorFor(g, i)
            return (
              <Reveal key={g.title + i} delay={0.05 * i}>
                <TiltCard color={c} className="p-5 sm:p-6 h-full">
                  <div className="relative flex items-center gap-2 mb-4">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: c, boxShadow: `0 0 12px ${c}` }} />
                    <h3 className="font-semibold text-white">{g.title}</h3>
                    <span className="ml-auto text-xs text-white/30">{list(g.items).length}</span>
                  </div>
                  <div className="relative flex flex-wrap gap-2">
                    {list(g.items).map((s) => (
                      <span key={s} className="text-sm px-3 py-1.5 rounded-lg text-white/80 hover:-translate-y-0.5 transition-transform" style={{ background: alpha(c, 0.08), border: `1px solid ${alpha(c, 0.2)}` }}>{s}</span>
                    ))}
                  </div>
                </TiltCard>
              </Reveal>
            )
          })}
        </div>
      </div>
      {all.length > 0 && (
        <div className="mt-14 relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]" aria-hidden>
          <div className="flex w-max gap-10 animate-marquee text-2xl sm:text-4xl font-black text-white/[0.06] whitespace-nowrap">
            {[...all, ...all].map((s, i) => <span key={i}>{s}</span>)}
          </div>
        </div>
      )}
    </section>
  )
}

/* ----------------------------------------------------------------- Awards */
export function Awards({ achievements = [], leadership = [], books = [] }) {
  return (
    <section id="awards" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="RECOGNITION" title="Achievements" accent="& Leadership" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {list(achievements).map((a, i) => {
            const c = colorFor(a, i)
            const Icon = awardIcon(a)
            return (
              <Reveal key={a.title + i} delay={0.04 * i}>
                <TiltCard color={c} className="p-5 h-full">
                  <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: alpha(c, 0.12), color: c }}><Icon size={18} /></span>
                      <span className="text-xs text-white/35">{a.year}</span>
                    </div>
                    <h3 className="font-bold text-white leading-snug">{a.title}</h3>
                    <p className="text-sm text-white/50 mt-1.5 leading-relaxed">{a.detail}</p>
                  </div>
                </TiltCard>
              </Reveal>
            )
          })}
        </div>

        {(list(leadership).length > 0 || list(books).length > 0) && (
          <div className="mt-6 grid lg:grid-cols-2 gap-4">
            {list(leadership).length > 0 && (
              <Reveal>
                <TiltCard color="#8B5CF6" max={3} className="p-5 sm:p-6 h-full">
                  <div className="relative text-[11px] tracking-[0.25em] text-white/40 mb-4">LEADERSHIP</div>
                  <div className="relative space-y-3">
                    {list(leadership).map((l, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <Users size={16} className="mt-0.5 text-violet-300 shrink-0" />
                        <div><div className="font-semibold text-white text-sm">{l.role}</div><div className="text-xs text-white/50">{l.org}</div></div>
                      </div>
                    ))}
                  </div>
                </TiltCard>
              </Reveal>
            )}
            {list(books).length > 0 && (
              <Reveal delay={0.08}>
                <TiltCard color="#F472B6" max={3} className="p-5 sm:p-6 h-full">
                  <div className="relative text-[11px] tracking-[0.25em] text-white/40 mb-4">BEYOND CODE · AUTHOR</div>
                  <div className="relative space-y-3">
                    {list(books).map((b, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <Feather size={16} className="mt-0.5 text-pink-300 shrink-0" />
                        <div><div className="font-semibold text-white text-sm">{b.title}</div><div className="text-xs text-white/50">{b.detail}</div></div>
                      </div>
                    ))}
                  </div>
                </TiltCard>
              </Reveal>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- Contact */
export function Contact({ profile = {}, onAsk }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch {}
  }
  const cards = [
    profile.email && { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}`, c: '#22D3EE' },
    profile.linkedin && { icon: Linkedin, label: 'LinkedIn', value: profile.linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: profile.linkedin, c: '#60A5FA' },
    profile.github && { icon: Github, label: 'GitHub', value: profile.github.replace(/^https?:\/\/(www\.)?/, ''), href: profile.github, c: '#8B5CF6' },
    profile.phone && { icon: Phone, label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}`, c: '#F472B6' },
  ].filter(Boolean)

  return (
    <section id="contact" className="relative py-20 md:py-28 overflow-hidden">
      <div aria-hidden className="absolute left-1/2 top-1/3 -translate-x-1/2 w-[700px] h-[360px] rounded-full bg-violet-600/15 blur-[120px]" />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <div className="text-[11px] tracking-[0.32em] text-cyan-300/70 font-semibold mb-4">LET&apos;S TALK</div>
          <h2 className="font-black leading-[0.95] tracking-tight" style={{ fontSize: 'clamp(40px, 8vw, 84px)' }}>
            <span className="text-gradient">Let&apos;s build</span><br /><span className="text-white">something real.</span>
          </h2>
          <p className="mt-5 text-white/55 max-w-xl mx-auto">{profile.availability}. I reply fastest by email.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-[#0B0F19] bg-gradient-to-r from-cyan-300 to-violet-400 hover:brightness-110 transition"><Mail size={16} /> Email me</a>
            <button onClick={copy} className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm glass text-white/85 hover:bg-white/10 transition">
              {copied ? <Check size={16} className="text-emerald-300" /> : <Copy size={16} />} {copied ? 'Copied!' : 'Copy email'}
            </button>
            <button onClick={onAsk} className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm border border-cyan-300/30 bg-cyan-300/[0.06] text-cyan-200 hover:bg-cyan-300/10 transition"><Sparkles size={16} /> Ask my AI</button>
          </div>
        </Reveal>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
          {cards.map((x, i) => (
            <Reveal key={x.label} delay={0.05 * i}>
              <a href={x.href} target={x.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="block h-full">
                <TiltCard color={x.c} className="p-4 h-full">
                  <div className="relative flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0" style={{ background: alpha(x.c, 0.12), color: x.c }}><x.icon size={18} /></span>
                    <div className="min-w-0"><div className="text-xs text-white/40">{x.label}</div><div className="text-sm text-white truncate">{x.value}</div></div>
                  </div>
                </TiltCard>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer({ name }) {
  return (
    <footer className="border-t border-white/[0.06] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/35">
        <span>© {new Date().getFullYear()} {name}</span>
        <a href="#top" className="inline-flex items-center gap-1.5 hover:text-white transition"><ArrowUp size={13} /> Back to top</a>
      </div>
    </footer>
  )
}
