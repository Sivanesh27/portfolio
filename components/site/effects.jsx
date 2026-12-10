'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useScroll, useSpring, useReducedMotion } from 'framer-motion'
import { alpha } from '@/lib/theme'

/** Thin gradient bar at the very top that fills as you scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0%' }}
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500"
    />
  )
}

/** Soft light that follows the mouse across the whole page (desktop only). */
export function CursorGlow() {
  const ref = useRef(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const el = ref.current
    let raf
    const move = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (el) el.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`
      })
    }
    window.addEventListener('pointermove', move)
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-0 hidden md:block w-[600px] h-[600px] rounded-full"
      style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.06), rgba(13,148,136,0.03) 40%, transparent 70%)' }}
    />
  )
}

/** Connected-particle network for the hero background. */
export function ParticleField() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0, h = 0, raf, visible = true
    const mouse = { x: -999, y: -999 }
    const resize = () => {
      w = canvas.offsetWidth; h = canvas.offsetHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const n = w < 768 ? 28 : 64
    const pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.4 + 0.4, hue: 175 + Math.random() * 75,
    }))
    const onMove = (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (!visible) return
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < n; i++) {
        const a = pts[i]
        if (!reduce) {
          a.x += a.vx; a.y += a.vy
          if (a.x < 0 || a.x > w) a.vx *= -1
          if (a.y < 0 || a.y > h) a.vy *= -1
        }
        for (let j = i + 1; j < n; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 120) {
            ctx.strokeStyle = `rgba(79,70,229,${0.12 * (1 - d / 120)})`
            ctx.lineWidth = 0.5
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
          }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y)
        if (dm < 160) {
          ctx.strokeStyle = `rgba(13,148,136,${0.35 * (1 - dm / 160)})`
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke()
        }
        ctx.fillStyle = `hsla(${a.hue},70%,48%,0.45)`
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill()
      }
    }
    draw()
    return () => {
      cancelAnimationFrame(raf); io.disconnect()
      window.removeEventListener('resize', resize); window.removeEventListener('pointermove', onMove)
    }
  }, [reduce])
  return <canvas ref={ref} aria-hidden className="absolute inset-0 w-full h-full" />
}

/** Fades and lifts its children in when they scroll into view. */
export function Reveal({ children, delay = 0, y = 24, className = '', as = 'div' }) {
  const M = motion[as] || motion.div
  return (
    <M
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </M>
  )
}

/** Card that tilts toward the pointer and lights up under it. Flat on touch screens. */
export function TiltCard({ children, color = '#4F46E5', className = '', style, onClick, max = 7, ...rest }) {
  const ref = useRef(null)
  const [fine, setFine] = useState(false)
  useEffect(() => { setFine(window.matchMedia('(pointer: fine)').matches) }, [])
  const onMove = (e) => {
    if (!fine) return
    const el = ref.current, r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${px * 100}%`)
    el.style.setProperty('--my', `${py * 100}%`)
    el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateY(-4px)`
  }
  const onLeave = () => { if (ref.current) ref.current.style.transform = '' }
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onClick}
      className={`tilt-card group relative rounded-2xl ${className}`}
      style={{ '--accent': color, '--accent-soft': alpha(color, 0.14), '--accent-line': alpha(color, 0.35), ...style }}
      {...rest}
    >
      <div aria-hidden className="tilt-glow pointer-events-none absolute inset-0 rounded-[inherit]" />
      {children}
    </div>
  )
}

/** Counts up to a number when it scrolls into view; leaves non-numbers alone. */
export function Counter({ value, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const str = String(value ?? '')
  const num = parseFloat(str)
  const isNum = /^\d+(\.\d+)?$/.test(str)
  const decimals = isNum && str.includes('.') ? str.split('.')[1].length : 0
  const [cur, setCur] = useState(isNum ? 0 : str)
  useEffect(() => {
    if (!isNum) { setCur(str); return }
    if (!inView) return
    let f = 0
    const total = 60
    const id = setInterval(() => {
      f++
      const e = 1 - Math.pow(1 - f / total, 3)
      setCur((num * e).toFixed(decimals))
      if (f >= total) { setCur(num.toFixed(decimals)); clearInterval(id) }
    }, 22)
    return () => clearInterval(id)
  }, [inView, isNum, num, str, decimals])
  return <span ref={ref} className="tabular-nums">{cur}{suffix}</span>
}

/** Cycles through phrases with a typing effect. */
export function Typewriter({ words = [] }) {
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [del, setDel] = useState(false)
  useEffect(() => {
    if (!words.length) return
    const word = words[i % words.length]
    const t = setTimeout(() => {
      if (!del) {
        const next = word.slice(0, text.length + 1)
        setText(next)
        if (next === word) setTimeout(() => setDel(true), 1400)
      } else {
        const next = word.slice(0, text.length - 1)
        setText(next)
        if (!next) { setDel(false); setI((v) => v + 1) }
      }
    }, del ? 35 : 70)
    return () => clearTimeout(t)
  }, [text, del, i, words])
  return (
    <span>
      {text}
      <span className="inline-block w-[2px] h-[1em] align-[-0.12em] ml-0.5 bg-indigo-500 animate-pulse" />
    </span>
  )
}

export function SectionHeading({ eyebrow, title, accent, sub }) {
  return (
    <Reveal className="mb-10 md:mb-14">
      <div className="text-[11px] tracking-[0.32em] text-indigo-600 font-semibold mb-3">{eyebrow}</div>
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900">
        {title} {accent && <span className="text-gradient">{accent}</span>}
      </h2>
      {sub && <p className="mt-3 text-slate-500 max-w-2xl text-sm sm:text-base leading-relaxed">{sub}</p>}
    </Reveal>
  )
}
