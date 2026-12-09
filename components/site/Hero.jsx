'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Github, Linkedin, Mail, MapPin, Sparkles, FileDown } from 'lucide-react'
import { ParticleField, Typewriter } from './effects'
import { fileUrl } from '@/lib/api'

const ease = [0.16, 1, 0.3, 1]

export default function Hero({ profile = {}, stats = [], resumeUrl, onAsk }) {
  const first = (profile.shortName || profile.name || '').toUpperCase()
  const chips = stats.slice(0, 3)

  return (
    <section id="top" className="relative min-h-[100svh] flex items-center overflow-hidden">
      <div aria-hidden className="absolute inset-0 grid-bg opacity-60" />
      <div aria-hidden className="absolute -top-32 right-[-10%] w-[520px] h-[520px] rounded-full bg-violet-600/20 blur-[120px]" />
      <div aria-hidden className="absolute bottom-[-20%] left-[-10%] w-[480px] h-[480px] rounded-full bg-cyan-500/15 blur-[120px]" />
      <ParticleField />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-28 pb-20 grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-8 items-center">
        {/* Text */}
        <div className="order-2 lg:order-1 text-center lg:text-left">
          {profile.currentRole && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className="inline-flex items-center gap-2 text-xs sm:text-sm px-3.5 py-1.5 rounded-full mb-6 border border-emerald-400/25 bg-emerald-400/[0.07] text-emerald-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {profile.currentRole}
            </motion.div>
          )}

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-white/40 tracking-[0.35em] text-xs sm:text-sm mb-2"
          >
            HI, I&apos;M
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease }}
            className="font-black leading-[0.92] tracking-tight text-gradient"
            style={{ fontSize: 'clamp(52px, 10vw, 112px)' }}
          >
            {first}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mt-2 text-white/35 tracking-[0.25em] text-xs sm:text-sm"
          >
            {(profile.name || '').toUpperCase()}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mt-6 text-lg sm:text-2xl font-semibold text-white/90 min-h-[1.6em]"
          >
            <Typewriter words={profile.roles?.length ? profile.roles : [profile.title]} />
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="mt-4 text-white/55 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0"
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, ease }}
            className="mt-8 flex flex-wrap gap-3 justify-center lg:justify-start"
          >
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-[#0B0F19] bg-gradient-to-r from-cyan-300 to-violet-400 shadow-[0_0_40px_-8px_rgba(34,211,238,0.6)] hover:brightness-110 transition"
            >
              View my work <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </a>
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium text-sm text-white glass hover:bg-white/10 transition"
            >
              <FileDown size={16} /> Resume
            </a>
            <button
              onClick={onAsk}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium text-sm text-cyan-200 border border-cyan-300/30 bg-cyan-300/[0.06] hover:bg-cyan-300/10 transition"
            >
              <Sparkles size={16} /> Ask my AI
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 flex items-center gap-5 justify-center lg:justify-start text-white/45"
          >
            {profile.github && <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-white transition"><Github size={20} /></a>}
            {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-white transition"><Linkedin size={20} /></a>}
            {profile.email && <a href={`mailto:${profile.email}`} aria-label="Email" className="hover:text-white transition"><Mail size={20} /></a>}
            <span className="w-px h-4 bg-white/10" />
            <span className="inline-flex items-center gap-1.5 text-xs"><MapPin size={13} />{profile.location}</span>
          </motion.div>
        </div>

        {/* Photo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.25, ease }}
          className="order-1 lg:order-2 relative mx-auto w-56 h-56 sm:w-72 sm:h-72 lg:w-[360px] lg:h-[360px]"
        >
          <div aria-hidden className="absolute -inset-6 rounded-full bg-gradient-to-tr from-cyan-400/25 via-violet-500/20 to-pink-400/20 blur-3xl" />
          <div aria-hidden className="absolute -inset-[3px] rounded-full animate-spin-slow" style={{ background: 'conic-gradient(from 0deg, #22D3EE, #8B5CF6, #F472B6, #22D3EE)' }} />
          <div className="absolute inset-0 rounded-full overflow-hidden bg-[#0B0F19] border-4 border-[#0B0F19]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fileUrl(profile.photo) || '/profile.jpeg'} alt={profile.name} className="w-full h-full object-cover object-top" />
          </div>

          {chips.map((s, i) => (
            <div
              key={s.label}
              className={`hidden sm:block absolute glass rounded-2xl px-4 py-3 animate-float ${
                ['-left-10 top-6', '-right-8 top-1/2', 'left-2 -bottom-4'][i]
              }`}
              style={{ animationDelay: `${i * 0.8}s` }}
            >
              <div className="text-xl font-black text-gradient leading-none">{s.value}{s.suffix}</div>
              <div className="text-[11px] text-white/55 mt-1 whitespace-nowrap">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      <a href="#about" aria-label="Scroll down" className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex w-6 h-10 rounded-full border border-white/20 justify-center pt-2">
        <motion.span animate={{ y: [0, 10, 0] }} transition={{ duration: 1.8, repeat: Infinity }} className="w-1 h-2 rounded-full bg-white/60" />
      </a>
    </section>
  )
}
