'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Heart, Upload, Play, Pause, Cpu, ShieldCheck, Activity, Waves, Gauge, Info } from 'lucide-react'
import { synthesize, analyse, parseSignal, PRESETS, FS } from '@/lib/ecg'

const STAGES = [
  { id: 'clean', label: 'ECG', hint: 'Band-passed 0.5-40 Hz signal with detected R-peaks' },
  { id: 'bp', label: '1 · Band-pass', hint: '5-15 Hz keeps the QRS energy, removes P/T waves, wander and noise' },
  { id: 'mwi', label: '2 · Energy', hint: 'Derivative → squared → 150 ms moving-window integration, with the adaptive threshold' },
]
const TONES = {
  emerald: 'from-emerald-500 to-teal-500', sky: 'from-sky-500 to-indigo-500', amber: 'from-amber-500 to-orange-500',
  red: 'from-rose-500 to-red-500', slate: 'from-slate-400 to-slate-500',
}
const WINDOW_S = 5

export default function EcgLab() {
  const [kind, setKind] = useState('normal')
  const [noise, setNoise] = useState(0.06)
  const [seed, setSeed] = useState(3)
  const [custom, setCustom] = useState(null) // { name, signal, fs }
  const [stage, setStage] = useState('clean')
  const [playing, setPlaying] = useState(true)
  const [beat, setBeat] = useState(0)
  const [err, setErr] = useState('')
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const canvasRef = useRef(null)
  const fileRef = useRef(null)
  const headRef = useRef(0) // playback position in samples

  const fs = custom?.fs || FS
  const signal = useMemo(() => custom?.signal || synthesize(kind, { noise, seed }), [custom, kind, noise, seed])
  const result = useMemo(() => analyse(signal, fs), [signal, fs])

  // ------------------------------------------------------------ monitor
  useEffect(() => {
    const cv = canvasRef.current
    const ctx = cv?.getContext('2d')
    if (!ctx) return
    let raf = 0, last = performance.now(), lastBeat = -1
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const fit = () => { cv.width = cv.offsetWidth * dpr; cv.height = cv.offsetHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    fit()
    window.addEventListener('resize', fit)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const draw = () => {
      const now = performance.now()
      const dt = (now - last) / 1000; last = now
      const n = signal.length
      const win = Math.min(n, Math.round(WINDOW_S * fs))
      if (playing && !reduce) headRef.current = (headRef.current + dt * fs) % n
      const head = reduce ? win : Math.floor(headRef.current)
      const w = cv.offsetWidth, h = cv.offsetHeight
      ctx.clearRect(0, 0, w, h)

      // ECG paper grid
      const px = w / win // px per sample
      const big = 0.2 * fs * px, small = big / 5
      ctx.lineWidth = 1
      for (let gx = 0, k = 0; gx < w; gx += small, k++) { ctx.strokeStyle = k % 5 ? 'rgba(244,63,94,0.07)' : 'rgba(244,63,94,0.16)'; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke() }
      for (let gy = h / 2, k = 0; gy < h; gy += small, k++) for (const y of [gy, h - gy]) { ctx.strokeStyle = k % 5 ? 'rgba(244,63,94,0.07)' : 'rgba(244,63,94,0.16)'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke() }

      const src = stage === 'mwi' ? result.mwi : stage === 'bp' ? result.bp : result.clean
      const start = Math.max(0, head - win)
      let lo = Infinity, hi = -Infinity
      for (let i = start; i < head; i++) { lo = Math.min(lo, src[i]); hi = Math.max(hi, src[i]) }
      if (stage === 'mwi') lo = 0
      const pad = (hi - lo) * 0.15 || 1
      const Y = (v) => h - 14 - ((v - lo + pad) / (hi - lo + 2 * pad)) * (h - 28)

      if (stage === 'mwi') {
        ctx.strokeStyle = 'rgba(245,158,11,0.9)'; ctx.setLineDash([6, 5]); ctx.beginPath()
        for (let i = start; i < head; i++) { const x = (i - start) * px; i === start ? ctx.moveTo(x, Y(result.thr[i])) : ctx.lineTo(x, Y(result.thr[i])) }
        ctx.stroke(); ctx.setLineDash([])
      }

      const grad = ctx.createLinearGradient(0, 0, w, 0)
      grad.addColorStop(0, 'rgba(79,70,229,0.15)'); grad.addColorStop(0.6, '#4F46E5'); grad.addColorStop(1, '#0D9488')
      ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.lineJoin = 'round'
      ctx.beginPath()
      for (let i = start; i < head; i++) { const x = (i - start) * px; i === start ? ctx.moveTo(x, Y(src[i])) : ctx.lineTo(x, Y(src[i])) }
      ctx.stroke()

      // R-peaks in view
      let seen = -1
      result.r.forEach((p, idx) => {
        if (p < start || p >= head) return
        seen = idx
        const x = (p - start) * px, y = Y(src[p])
        const ect = result.ectopic.includes(idx)
        ctx.fillStyle = ect ? '#F59E0B' : '#E11D48'
        ctx.beginPath(); ctx.arc(x, stage === 'clean' ? y - 8 : y, 4, 0, Math.PI * 2); ctx.fill()
        if (stage === 'clean' && idx > 0) {
          const rr = Math.round(((p - result.r[idx - 1]) / fs) * 1000)
          ctx.fillStyle = 'rgba(71,85,105,0.85)'; ctx.font = '10px ui-monospace, monospace'; ctx.textAlign = 'center'
          ctx.fillText(`${rr} ms`, x, 12)
        }
      })
      if (seen !== lastBeat && seen >= 0) { lastBeat = seen; setBeat((b) => b + 1) }

      // sweep head glow
      const hx = (head - start) * px
      ctx.fillStyle = 'rgba(13,148,136,0.9)'; ctx.beginPath(); ctx.arc(hx, Y(src[Math.max(0, head - 1)]), 3.5, 0, Math.PI * 2); ctx.fill()

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit) }
  }, [signal, result, stage, playing, fs])

  // ------------------------------------------------------------ inputs
  const pick = (k) => { setCustom(null); setKind(k); setSeed((s) => s + 1); headRef.current = 0; setErr('') }
  const onFile = async (file) => {
    if (!file) return
    setErr('')
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('File is over 5 MB')
      const sig = parseSignal(await file.text())
      const rate = Number(prompt('Sampling rate of this recording in Hz?', '250')) || 250
      if (sig.length < rate * 4) throw new Error('Need at least 4 seconds of samples (one number per line).')
      setCustom({ name: file.name, signal: sig.slice(0, rate * 120), fs: rate })
      headRef.current = 0
    } catch (e) { setErr(e.message || 'Could not read that file') }
  }

  const stats = [
    { label: 'Heart rate', value: result.hr ? `${result.hr.toFixed(0)}` : '—', unit: 'bpm', icon: Heart },
    { label: 'Beats found', value: result.r.length, unit: '', icon: Activity },
    { label: 'SDNN', value: result.rr.length ? result.sdnn.toFixed(0) : '—', unit: 'ms', icon: Waves },
    { label: 'RMSSD', value: result.rr.length ? result.rmssd.toFixed(0) : '—', unit: 'ms', icon: Gauge },
  ]

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([k, v]) => (
          <button key={k} onClick={() => pick(k)}
            className={`px-3.5 py-2 rounded-full text-sm font-medium transition border ${!custom && kind === k ? 'bg-slate-900 text-white border-slate-900' : 'bg-white/80 text-slate-700 border-slate-200 hover:border-indigo-300'}`}>
            {v.label}
          </button>
        ))}
        <input ref={fileRef} type="file" accept=".csv,.txt,.dat" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
        <button onClick={() => fileRef.current?.click()}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium border transition ${custom ? 'bg-slate-900 text-white border-slate-900' : 'bg-white/80 text-slate-700 border-slate-200 hover:border-indigo-300'}`}>
          <Upload size={14} /> {custom ? custom.name : 'Your own CSV'}
        </button>
      </div>
      {err && <p className="text-sm text-rose-600">{err}</p>}

      <div className="grid lg:grid-cols-[1fr_340px] gap-5">
        {/* Monitor */}
        <div className="rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_-30px_rgba(79,70,229,0.35)] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
            <div className="flex gap-1 p-1 rounded-full bg-slate-100">
              {STAGES.map((s) => (
                <button key={s.id} onClick={() => setStage(s.id)} title={s.hint}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition ${stage === s.id ? 'bg-white text-slate-900 shadow' : 'text-slate-600 hover:text-slate-900'}`}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600">
                <Heart key={beat} size={16} className="fill-rose-500 text-rose-500 animate-[heartbeat_.5s_ease-out]" />
                {result.hr ? result.hr.toFixed(0) : '—'} <span className="text-xs font-medium text-slate-500">bpm</span>
              </span>
              <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'} className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700">
                {playing ? <Pause size={14} /> : <Play size={14} />}
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="block w-full h-[240px] sm:h-[300px]" aria-label="Live ECG trace with detected heartbeats" role="img" />
          <div className="px-4 py-3 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span>{STAGES.find((s) => s.id === stage).hint}</span>
            {!custom && (
              <label className="ml-auto inline-flex items-center gap-2">
                Noise
                <input type="range" min="0" max="0.3" step="0.01" value={noise} onChange={(e) => setNoise(Number(e.target.value))} className="w-28 accent-indigo-600" />
                <span className="w-8 tabular-nums">{Math.round((noise / 0.3) * 100)}%</span>
              </label>
            )}
          </div>
        </div>

        {/* Result */}
        <div className="space-y-4">
          <div className={`keep-light rounded-3xl p-5 text-white shadow-lg bg-gradient-to-br ${TONES[result.tone]}`} aria-live="polite">
            <div className="text-[11px] uppercase tracking-[0.25em] opacity-80">Detected rhythm</div>
            <div className="mt-1.5 text-xl font-black leading-tight">{result.label}</div>
            {result.confidence > 0 && (
              <div className="mt-3">
                <div className="flex justify-between text-xs opacity-90"><span>Confidence</span><span>{Math.round(result.confidence * 100)}%</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-white/25 overflow-hidden"><div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${result.confidence * 100}%` }} /></div>
              </div>
            )}
            <p className="mt-3 text-sm leading-relaxed opacity-95">{result.why}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-slate-200 bg-white/90 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500"><s.icon size={13} />{s.label}</div>
                <div className="mt-1 text-2xl font-black text-slate-900 tabular-nums">{s.value}<span className="ml-1 text-xs font-medium text-slate-500">{s.unit}</span></div>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-3.5 text-xs text-slate-600 space-y-1.5">
            <div className="flex items-center gap-2"><Cpu size={13} className="text-indigo-600 shrink-0" /> <span>Analysed {result.samples} samples in <b>{mounted ? `${result.ms.toFixed(1)} ms` : '…'}</b>, on your device</span></div>
            <div className="flex items-center gap-2"><ShieldCheck size={13} className="text-emerald-600 shrink-0" /> <span>Nothing is uploaded. All processing runs in your browser</span></div>
          </div>
        </div>
      </div>

      <p className="flex items-start gap-2 text-xs text-slate-500">
        <Info size={13} className="mt-0.5 shrink-0" />
        Educational demo using synthetic ECGs and a classical Pan-Tompkins detector with rule-based rhythm analysis. Not a medical device and not for diagnosis.
      </p>
    </div>
  )
}
