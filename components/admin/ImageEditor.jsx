'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { X, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, ZoomIn, ArrowLeft, Check, Loader2, RefreshCw } from 'lucide-react'

const RATIOS = [
  { id: '1:1', label: 'Square', r: 1 },
  { id: '4:5', label: 'Portrait 4:5', r: 4 / 5 },
  { id: '3:4', label: 'Portrait 3:4', r: 3 / 4 },
  { id: 'orig', label: 'Original', r: null },
]
const START = { zoom: 1, x: 0, y: 0, quarter: 0, straighten: 0, flipX: false, flipY: false, brightness: 100, contrast: 100, saturation: 100, warmth: 0, ratio: '1:1' }
const VIEW = 340 // longest side of the editing area, in CSS px

/** Applies brightness/contrast/saturation/warmth to pixels (works in every browser, including Safari). */
function adjustPixels(ctx, w, h, s) {
  if (s.brightness === 100 && s.contrast === 100 && s.saturation === 100 && s.warmth === 0) return
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  const b = s.brightness / 100, c = s.contrast / 100, sat = s.saturation / 100, warm = s.warmth * 0.6
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] * b, g = d[i + 1] * b, bl = d[i + 2] * b
    r = (r - 128) * c + 128; g = (g - 128) * c + 128; bl = (bl - 128) * c + 128
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * bl
    r = l + (r - l) * sat; g = l + (g - l) * sat; bl = l + (bl - l) * sat
    d[i] = r + warm; d[i + 1] = g; d[i + 2] = bl - warm
  }
  ctx.putImageData(img, 0, 0)
}

/**
 * Crop + adjust + preview + approve. Calls onApprove(File) only after the user approves the preview.
 * `round` shows a circular guide and a circular preview (profile photos).
 */
export default function ImageEditor({ file, round, onCancel, onApprove }) {
  const [img, setImg] = useState(null)
  const [s, setS] = useState(START)
  const [step, setStep] = useState('edit') // edit | preview
  const [result, setResult] = useState(null) // { url, blob }
  const [saving, setSaving] = useState(false)
  const canvasRef = useRef(null)
  const drag = useRef(null)
  const set = (patch) => setS((p) => ({ ...p, ...patch }))

  useEffect(() => {
    const url = URL.createObjectURL(file)
    const i = new Image()
    i.onload = () => setImg(i)
    i.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  const ratio = (RATIOS.find((r) => r.id === s.ratio)?.r) || (img ? img.naturalWidth / img.naturalHeight : 1)
  const viewW = ratio >= 1 ? VIEW : Math.round(VIEW * ratio)
  const viewH = ratio >= 1 ? Math.round(VIEW / ratio) : VIEW

  /** Draws the photo into a canvas of size cw×ch using the current settings. */
  const draw = useCallback((canvas, cw, ch) => {
    if (!img) return
    canvas.width = cw; canvas.height = ch
    const ctx = canvas.getContext('2d')
    const k = cw / viewW
    const angle = ((s.quarter * 90 + s.straighten) * Math.PI) / 180
    const w = img.naturalWidth, h = img.naturalHeight
    const cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle))
    // smallest scale at which the rotated photo still covers the whole frame
    const cover = Math.max((viewW * cos + viewH * sin) / w, (viewW * sin + viewH * cos) / h)
    const scale = cover * s.zoom * k
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch)
    ctx.imageSmoothingQuality = 'high'
    ctx.save()
    ctx.translate(cw / 2 + s.x * k, ch / 2 + s.y * k)
    ctx.rotate(angle)
    ctx.scale(s.flipX ? -scale : scale, s.flipY ? -scale : scale)
    ctx.drawImage(img, -w / 2, -h / 2)
    ctx.restore()
    adjustPixels(ctx, cw, ch, s)
  }, [img, s, viewW, viewH])

  useEffect(() => {
    const c = canvasRef.current
    if (!c || step !== 'edit') return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    draw(c, Math.round(viewW * dpr), Math.round(viewH * dpr))
  }, [draw, viewW, viewH, step])

  /** Keeps the photo covering the frame when dragging (no empty edges). */
  const clampPan = (x, y, zoom = s.zoom) => {
    const limX = Math.max(0, (viewW * zoom - viewW) / 2), limY = Math.max(0, (viewH * zoom - viewH) / 2)
    return { x: Math.max(-limX, Math.min(limX, x)), y: Math.max(-limY, Math.min(limY, y)) }
  }

  const onDown = (e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, x: s.x, y: s.y } }
  const onMove = (e) => {
    if (!drag.current) return
    const d = drag.current
    set(clampPan(d.x + e.clientX - d.px, d.y + e.clientY - d.py))
  }
  const onUp = () => { drag.current = null }
  const setZoom = (z) => { const zoom = Math.max(1, Math.min(4, z)); set({ zoom, ...clampPan(s.x, s.y, zoom) }) }
  const onWheel = (e) => setZoom(s.zoom - e.deltaY * 0.0015)

  const makePreview = async () => {
    const long = 1000
    const cw = ratio >= 1 ? long : Math.round(long * ratio)
    const ch = ratio >= 1 ? Math.round(long / ratio) : long
    const c = document.createElement('canvas')
    draw(c, cw, ch)
    const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.9)) || await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9))
    if (result?.url) URL.revokeObjectURL(result.url)
    setResult({ blob, url: URL.createObjectURL(blob) })
    setStep('preview')
  }
  useEffect(() => () => { if (result?.url) URL.revokeObjectURL(result.url) }, [result])

  const approve = async () => {
    setSaving(true)
    try {
      const ext = result.blob.type === 'image/webp' ? 'webp' : 'jpg'
      await onApprove(new File([result.blob], `${(file.name || 'photo').replace(/\.\w+$/, '')}-edited.${ext}`, { type: result.blob.type }))
    } finally { setSaving(false) }
  }

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && !saving && onCancel()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onCancel, saving])

  const slider = (label, k, min, max, unit = '') => (
    <label className="block">
      <div className="flex justify-between text-[11px] text-slate-500 mb-1"><span>{label}</span><span className="font-mono">{s[k]}{unit}</span></div>
      <input type="range" min={min} max={max} value={s[k]} onChange={(e) => set({ [k]: +e.target.value })} onDoubleClick={() => set({ [k]: START[k] })} className="w-full accent-indigo-600" />
    </label>
  )
  const iconBtn = (label, onClick, children, active) => (
    <button key={label} type="button" onClick={onClick} aria-label={label} title={label} className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition ${active ? 'border-indigo-400 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-700 hover:bg-slate-100'}`}>{children}</button>
  )

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm grid place-items-center p-3" role="dialog" aria-modal="true" aria-label="Edit photo">
      <div className="w-full max-w-3xl max-h-[95vh] overflow-auto bg-white rounded-2xl shadow-2xl text-slate-900">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
          <div className="font-semibold">{step === 'edit' ? 'Crop and adjust' : 'Preview'}</div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className={step === 'edit' ? 'text-indigo-600 font-semibold' : ''}>1. Edit</span>
            <span className={step === 'preview' ? 'text-indigo-600 font-semibold' : ''}>2. Preview &amp; approve</span>
            <button type="button" onClick={onCancel} disabled={saving} aria-label="Cancel" className="p-1.5 rounded-lg hover:bg-slate-100"><X size={18} /></button>
          </div>
        </div>

        {!img ? (
          <div className="p-16 grid place-items-center"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : step === 'edit' ? (
          <div className="grid md:grid-cols-[auto_1fr] gap-5 p-5">
            <div className="flex flex-col items-center gap-3">
              <div className="relative rounded-xl overflow-hidden bg-slate-100 touch-none select-none cursor-grab active:cursor-grabbing" style={{ width: viewW, height: viewH }}
                onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onWheel}>
                <canvas ref={canvasRef} style={{ width: viewW, height: viewH }} className="block" />
                {/* rule-of-thirds grid + circular guide */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, i) => <div key={i} className="border border-white/30" />)}
                </div>
                {round && <div className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: '0 0 0 9999px rgba(15,23,42,.45)', border: '2px solid rgba(255,255,255,.9)' }} />}
              </div>
              <p className="text-[11px] text-slate-500">Drag to move · scroll or use the slider to zoom</p>
            </div>

            <div className="space-y-4 min-w-0">
              <div>
                <div className="text-xs font-semibold text-slate-600 mb-2">Crop shape</div>
                <div className="flex flex-wrap gap-1.5">
                  {RATIOS.map((r) => (
                    <button key={r.id} type="button" onClick={() => set({ ratio: r.id, x: 0, y: 0 })} className={`text-xs px-3 py-1.5 rounded-lg border ${s.ratio === r.id ? 'border-indigo-400 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>{r.label}</button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ZoomIn size={15} className="text-slate-500 shrink-0" />
                <input type="range" min={1} max={4} step={0.01} value={s.zoom} onChange={(e) => setZoom(+e.target.value)} aria-label="Zoom" className="w-full accent-indigo-600" />
                <span className="text-[11px] font-mono text-slate-500 w-10 text-right">{s.zoom.toFixed(1)}×</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {iconBtn('Rotate left', () => set({ quarter: s.quarter - 1, x: 0, y: 0 }), <RotateCcw size={16} />)}
                {iconBtn('Rotate right', () => set({ quarter: s.quarter + 1, x: 0, y: 0 }), <RotateCw size={16} />)}
                {iconBtn('Flip horizontally', () => set({ flipX: !s.flipX }), <FlipHorizontal size={16} />, s.flipX)}
                {iconBtn('Flip vertically', () => set({ flipY: !s.flipY }), <FlipVertical size={16} />, s.flipY)}
                <button type="button" onClick={() => setS({ ...START, ratio: s.ratio })} className="ml-auto inline-flex items-center gap-1.5 text-xs px-3 rounded-lg text-slate-600 hover:bg-slate-100"><RefreshCw size={13} /> Reset</button>
              </div>
              {slider('Straighten', 'straighten', -45, 45, '°')}
              <div className="grid sm:grid-cols-2 gap-x-4 gap-y-3">
                {slider('Brightness', 'brightness', 50, 150, '%')}
                {slider('Contrast', 'contrast', 50, 150, '%')}
                {slider('Saturation', 'saturation', 0, 200, '%')}
                {slider('Warmth', 'warmth', -50, 50, '')}
              </div>
              <p className="text-[11px] text-slate-400">Double-click a slider to reset it.</p>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <p className="text-sm text-slate-600 mb-4">This is how the photo will look. Nothing is uploaded until you approve.</p>
            <div className="flex flex-wrap items-end justify-center gap-8 py-4 rounded-xl bg-slate-50 border border-slate-200">
              {/* eslint-disable @next/next/no-img-element */}
              <figure className="text-center">
                <img src={result.url} alt="Edited photo, large" className={`w-56 object-cover shadow-lg ${round ? 'h-56 rounded-full' : 'rounded-2xl'}`} />
                <figcaption className="mt-2 text-[11px] text-slate-500">On the home page</figcaption>
              </figure>
              {round && (
                <figure className="text-center">
                  <img src={result.url} alt="Edited photo, small" className="w-12 h-12 rounded-full object-cover shadow" />
                  <figcaption className="mt-2 text-[11px] text-slate-500">Small (chat avatar)</figcaption>
                </figure>
              )}
              <figure className="text-center">
                <img src={result.url} alt="Edited photo, full crop" className="w-32 rounded-lg shadow" />
                <figcaption className="mt-2 text-[11px] text-slate-500">Full crop</figcaption>
              </figure>
              {/* eslint-enable @next/next/no-img-element */}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200">
          {step === 'edit' ? (
            <>
              <button type="button" onClick={onCancel} className="text-sm px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100">Cancel</button>
              <button type="button" disabled={!img} onClick={makePreview} className="text-sm px-4 py-2 rounded-xl text-white bg-gradient-to-r from-indigo-600 to-violet-600 disabled:opacity-50">Preview</button>
            </>
          ) : (
            <>
              <button type="button" disabled={saving} onClick={() => setStep('edit')} className="inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"><ArrowLeft size={15} /> Back to edit</button>
              <button type="button" disabled={saving} onClick={approve} className="inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl text-white bg-gradient-to-r from-indigo-600 to-violet-600 disabled:opacity-60">
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Approve &amp; update
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
