'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

/* Creative, interactive canvas layers for the public site.
   All of them: pause when the tab is hidden, cap device-pixel-ratio,
   scale particle counts down on small screens and switch off for
   prefers-reduced-motion. */

const isTyping = (el) => !!el?.closest?.('input, textarea, select, [contenteditable="true"]')

/* --------------------------------------------------------------------------
   FlowBackground — page-wide "silk" of particles drifting along a smooth
   flow field. The cursor stirs a vortex into it; a click sends a shockwave.
   -------------------------------------------------------------------------- */
export function FlowBackground() {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return

    // Weak devices / data-saver: skip entirely.
    const conn = navigator.connection
    if ((navigator.hardwareConcurrency || 8) <= 2 || conn?.saveData) return
    const SCALE = 0.6 // render at 60% resolution; CSS stretches it (trails are soft anyway)
    const FRAME_MS = 1000 / 30 // 30 fps is plenty for slow drifting trails
    let w = 0, h = 0, raf = 0, running = false, t = 0, last = 0
    const mouse = { x: -9999, y: -9999, active: false }
    const waves = [] // { x, y, r, life }
    let parts = []
    // indigo → violet → sky → teal
    const COLORS = ['79,70,229', '124,58,237', '2,132,199', '14,165,233', '13,148,136', '236,72,153']
    const BUCKETS = COLORS.length

    const spawn = (p) => {
      p.x = Math.random() * w
      p.y = Math.random() * h
      p.life = 0
      p.max = 120 + Math.random() * 220
      p.vx = 0; p.vy = 0
      p.c = Math.random() < 0.06 ? 5 : Math.min(BUCKETS - 2, Math.floor((p.x / Math.max(w, 1)) * (BUCKETS - 1)))
      return p
    }

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight
      canvas.width = Math.floor(w * SCALE); canvas.height = Math.floor(h * SCALE)
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
      const target = Math.min(w < 768 ? 110 : 340, Math.floor((w * h) / 5000))
      parts = Array.from({ length: target }, () => spawn({}))
    }

    // cheap smooth pseudo-noise angle field
    const angle = (x, y) => {
      const s = 0.0016, sy = window.scrollY * 0.0009
      return (
        Math.sin(x * s + t * 0.25) * 1.4 +
        Math.cos(y * s * 1.3 - sy + t * 0.18) * 1.6 +
        Math.sin((x + y) * s * 0.6 + t * 0.1) * 1.1
      )
    }

    const frame = (now) => {
      if (!running) return
      raf = requestAnimationFrame(frame)
      if (now - last < FRAME_MS) return
      last = now
      t += 0.024
      // fade old trails to transparent (keeps the backdrop blobs visible underneath)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.13)'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'

      for (let i = waves.length - 1; i >= 0; i--) {
        const wv = waves[i]
        wv.r += 18; wv.life -= 0.04
        if (wv.life <= 0) waves.splice(i, 1)
      }

      const paths = Array.from({ length: BUCKETS }, () => new Path2D())
      for (const p of parts) {
        const a = angle(p.x, p.y)
        let ax = Math.cos(a) * 0.6, ay = Math.sin(a) * 0.6

        if (mouse.active) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < 32000) {
            const d = Math.sqrt(d2) || 1, f = (1 - d / 179)
            ax += (-dy / d) * f * 2.4 + (dx / d) * f * 0.8 // swirl + gentle push
            ay += (dx / d) * f * 2.4 + (dy / d) * f * 0.8
          }
        }
        for (const wv of waves) {
          const dx = p.x - wv.x, dy = p.y - wv.y
          const d = Math.sqrt(dx * dx + dy * dy) || 1
          const band = Math.abs(d - wv.r)
          if (band < 60) { const f = (1 - band / 60) * wv.life * 6; ax += (dx / d) * f; ay += (dy / d) * f }
        }

        p.vx = p.vx * 0.86 + ax * 1.0
        p.vy = p.vy * 0.86 + ay * 1.0
        const ox = p.x, oy = p.y
        p.x += p.vx; p.y += p.vy; p.life++
        if (p.life > p.max || p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) { spawn(p); continue }
        const path = paths[p.c]
        path.moveTo(ox, oy); path.lineTo(p.x, p.y)
      }
      ctx.lineWidth = 1.1
      ctx.lineCap = 'round'
      for (let b = 0; b < BUCKETS; b++) {
        ctx.strokeStyle = `rgba(${COLORS[b]},${b === 5 ? 0.45 : 0.32})`
        ctx.stroke(paths[b])
      }
    }

    const start = () => { if (!running && !document.hidden) { running = true; raf = requestAnimationFrame(frame) } }
    const stop = () => { running = false; cancelAnimationFrame(raf) }
    const onVis = () => (document.hidden ? stop() : start())
    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true }
    const onLeave = () => { mouse.active = false }
    const onDown = (e) => { if (!isTyping(e.target)) waves.push({ x: e.clientX, y: e.clientY, r: 0, life: 1 }) }

    resize(); start()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      stop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [reduce])

  if (reduce) return null
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 w-screen h-screen opacity-70" />
}

/* --------------------------------------------------------------------------
   ClickSparks — a small burst of sparks + ring wherever you click/tap.
   -------------------------------------------------------------------------- */
export function ClickSparks() {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0, h = 0, raf = 0, running = false
    const sparks = [], rings = []
    const HUES = [243, 262, 199, 174, 330]

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const frame = () => {
      ctx.clearRect(0, 0, w, h)
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]
        r.r += (r.max - r.r) * 0.14; r.a -= 0.035
        if (r.a <= 0) { rings.splice(i, 1); continue }
        ctx.strokeStyle = `hsla(${r.hue},80%,55%,${r.a})`
        ctx.lineWidth = 2
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke()
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.x += s.vx; s.y += s.vy; s.vx *= 0.9; s.vy = s.vy * 0.9 + 0.12; s.a -= 0.028
        if (s.a <= 0) { sparks.splice(i, 1); continue }
        ctx.strokeStyle = `hsla(${s.hue},85%,55%,${s.a})`
        ctx.lineWidth = 2; ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 2.4, s.y - s.vy * 2.4); ctx.stroke()
      }
      if (sparks.length || rings.length) raf = requestAnimationFrame(frame)
      else running = false
    }
    const onDown = (e) => {
      if (isTyping(e.target)) return
      const hue = HUES[Math.floor(Math.random() * HUES.length)]
      rings.push({ x: e.clientX, y: e.clientY, r: 2, max: 46, a: 0.7, hue })
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, v = 3 + Math.random() * 4
        sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 1, hue: HUES[(i + 1) % HUES.length] })
      }
      if (!running) { running = true; raf = requestAnimationFrame(frame) }
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointerdown', onDown, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [reduce])

  if (reduce) return null
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[70] w-screen h-screen" />
}

/* --------------------------------------------------------------------------
   DotGlobe — a 3D sphere of dots that spins on its own, tilts toward the
   cursor, can be dragged/flung to spin, and pulses when clicked.
   Parent must be `relative`; it fills the parent (use negative inset).
   -------------------------------------------------------------------------- */
export function DotGlobe({ className = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let size = 0, raf = 0, running = false, visible = true
    const N = window.innerWidth < 768 ? 160 : 280
    const pts = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, hot: Math.random() < 0.05 })
    }
    let ry = 0, rx = -0.35, vy = reduce ? 0 : 0.004, tilt = 0, targetTilt = 0, pulse = 0
    let drag = null

    const resize = () => {
      size = canvas.offsetWidth
      canvas.width = size * dpr; canvas.height = size * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const draw = () => {
      ctx.clearRect(0, 0, size, size)
      const c = size / 2, R = size * 0.46 * (1 + pulse * 0.06)
      const cy = Math.cos(ry), sy = Math.sin(ry), ax = rx + tilt
      const cx = Math.cos(ax), sx = Math.sin(ax)
      for (const p of pts) {
        const x1 = p.x * cy - p.z * sy
        const z1 = p.x * sy + p.z * cy
        const y2 = p.y * cx - z1 * sx
        const z2 = p.y * sx + z1 * cx
        const depth = (z2 + 1) / 2 // 0 back … 1 front
        const px = c + x1 * R, py = c + y2 * R
        const rad = (p.hot ? 2.6 : 1.3) * (0.45 + depth * 0.9)
        if (p.hot) ctx.fillStyle = `rgba(236,72,153,${0.25 + depth * 0.7})`
        else {
          const k = (x1 + 1) / 2
          ctx.fillStyle = `rgba(${Math.round(79 - 66 * k)},${Math.round(70 + 78 * k)},${Math.round(229 - 93 * k)},${0.1 + depth * 0.65})`
        }
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill()
      }
    }
    let lastG = 0
    const frame = (now) => {
      if (!running) return
      raf = requestAnimationFrame(frame)
      if (now - lastG < 1000 / 40) return
      lastG = now
      if (!drag) { ry += vy * 1.5; vy += ((reduce ? 0 : 0.004) - vy) * 0.02 }
      tilt += (targetTilt - tilt) * 0.06
      pulse *= 0.92
      draw()
    }
    const start = () => { if (!running && visible && !document.hidden) { running = true; raf = requestAnimationFrame(frame) } }
    const stop = () => { running = false; cancelAnimationFrame(raf) }
    const sync = () => (visible && !document.hidden ? start() : stop())

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      targetTilt = Math.max(-0.5, Math.min(0.5, ((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 0.9))
      if (drag) {
        const dx = e.clientX - drag.x
        drag.x = e.clientX
        ry += dx * 0.01; vy = dx * 0.01
      }
    }
    const onDown = (e) => {
      drag = { x: e.clientX, moved: 0 }
      pulse = 1
      canvas.setPointerCapture?.(e.pointerId)
    }
    const onUp = () => { drag = null }

    resize(); draw()
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync() })
    io.observe(canvas)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    canvas.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      stop(); io.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [reduce])

  return (
    <canvas
      ref={ref}
      aria-hidden
      title="Drag to spin"
      className={`absolute cursor-grab active:cursor-grabbing touch-pan-y ${className}`}
    />
  )
}
