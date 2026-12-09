'use client'

import { useRef, useState } from 'react'
import { Upload, X, ChevronLeft, ChevronRight, Loader2, Wand2, ImagePlus } from 'lucide-react'
import { api, fileUrl } from '@/lib/api'
import { PALETTE, hslToHex, hexToHue } from '@/lib/theme'

export const inputCls =
  'w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2.5 text-[16px] sm:text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-300/60 focus:bg-white/[0.06] transition'

export function Label({ children, hint }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <span className="text-xs font-semibold text-white/70">{children}</span>
      {hint && <span className="text-[11px] text-white/35 text-right">{hint}</span>}
    </div>
  )
}

export async function uploadFile(file, token) {
  const form = new FormData()
  form.append('file', file)
  const { url } = await api('/api/files', { method: 'POST', token, form })
  return url
}

export function TextField({ value, onChange, multiline, rows = 4, ...rest }) {
  return multiline ? (
    <textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={`${inputCls} resize-y leading-relaxed`} {...rest} />
  ) : (
    <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls} {...rest} />
  )
}

/** One entry per line, stored as an array. */
export function LinesField({ value, onChange, rows = 4, placeholder }) {
  const arr = Array.isArray(value) ? value : []
  return (
    <textarea
      rows={Math.max(rows, arr.length + 1)}
      value={arr.join('\n')}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value.split('\n'))}
      className={`${inputCls} resize-y leading-relaxed`}
    />
  )
}

/** Chips: type and press Enter or comma. */
export function TagsField({ value, onChange, placeholder = 'Type and press Enter' }) {
  const arr = Array.isArray(value) ? value.filter(Boolean) : []
  const [text, setText] = useState('')
  const add = (raw) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean).filter((s) => !arr.includes(s))
    if (parts.length) onChange([...arr, ...parts])
    setText('')
  }
  return (
    <div className={`${inputCls} flex flex-wrap gap-1.5 items-center py-2`}>
      {arr.map((t, i) => (
        <span key={t + i} className="inline-flex items-center gap-1 text-xs pl-2.5 pr-1 py-1 rounded-lg bg-cyan-300/10 border border-cyan-300/20 text-cyan-100">
          {t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(arr.filter((_, j) => j !== i))} className="p-0.5 rounded hover:bg-white/10"><X size={12} /></button>
        </span>
      ))}
      <input
        value={text}
        onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); add(text) }
          if (e.key === 'Backspace' && !text && arr.length) onChange(arr.slice(0, -1))
        }}
        onBlur={() => text && add(text)}
        placeholder={arr.length ? '' : placeholder}
        className="flex-1 min-w-[120px] bg-transparent outline-none text-[16px] sm:text-sm py-0.5"
      />
    </div>
  )
}

export function BoolField({ value, onChange, label }) {
  return (
    <button type="button" onClick={() => onChange(!value)} className="inline-flex items-center gap-3 text-sm text-white/80">
      <span className={`relative w-11 h-6 rounded-full transition ${value ? 'bg-gradient-to-r from-cyan-400 to-violet-500' : 'bg-white/10'}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${value ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  )
}

export function SelectField({ value, onChange, options }) {
  return (
    <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={`${inputCls} [&>option]:bg-[#0E1322]`}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

/** Auto colour, palette swatches, a hue scale, and a free picker. */
export function ColorField({ value, onChange, autoColor }) {
  const isAuto = !value
  const current = value || autoColor
  const [sat, setSat] = useState(85)
  const [light, setLight] = useState(62)
  const hue = hexToHue(current)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onChange('')}
          className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition ${isAuto ? 'border-cyan-300/60 bg-cyan-300/10 text-cyan-100' : 'border-white/10 text-white/60 hover:text-white'}`}
        >
          <Wand2 size={13} /> Auto
          <span className="w-3.5 h-3.5 rounded-full" style={{ background: autoColor }} />
        </button>
        {PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Use ${c}`}
            onClick={() => onChange(c)}
            className={`w-7 h-7 rounded-lg transition hover:scale-110 ${value?.toLowerCase() === c.toLowerCase() ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0E1322]' : ''}`}
            style={{ background: c }}
          />
        ))}
        <label className="relative w-7 h-7 rounded-lg overflow-hidden border border-white/20 cursor-pointer" title="Pick any colour">
          <input type="color" value={current} onChange={(e) => onChange(e.target.value)} className="absolute -inset-2 w-12 h-12 cursor-pointer" />
        </label>
        <span className="text-xs font-mono text-white/50">{isAuto ? 'auto' : current}</span>
      </div>
      <div>
        <div className="text-[11px] text-white/40 mb-1">Colour scale</div>
        <input
          type="range" min={0} max={359} value={hue}
          onChange={(e) => onChange(hslToHex(Number(e.target.value), sat, light))}
          className="w-full h-3 rounded-full appearance-none cursor-pointer"
          style={{ background: `linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) => hslToHex(i * 30, sat, light)).join(',')})` }}
        />
        <div className="grid grid-cols-2 gap-3 mt-2">
          <label className="text-[11px] text-white/40">Vividness
            <input type="range" min={30} max={100} value={sat} onChange={(e) => { setSat(+e.target.value); onChange(hslToHex(hue, +e.target.value, light)) }} className="w-full accent-cyan-300" />
          </label>
          <label className="text-[11px] text-white/40">Brightness
            <input type="range" min={40} max={80} value={light} onChange={(e) => { setLight(+e.target.value); onChange(hslToHex(hue, sat, +e.target.value)) }} className="w-full accent-cyan-300" />
          </label>
        </div>
      </div>
    </div>
  )
}

export function ImageField({ value, onChange, token, round }) {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const pick = async (file) => {
    if (!file) return
    setBusy(true); setErr('')
    try { onChange(await uploadFile(file, token)) } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }
  return (
    <div className="flex items-center gap-4">
      <div className={`relative w-24 h-24 shrink-0 overflow-hidden bg-white/[0.04] border border-white/10 grid place-items-center ${round ? 'rounded-full' : 'rounded-xl'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={fileUrl(value)} alt="" className="w-full h-full object-cover object-top" /> : <ImagePlus className="text-white/25" />}
        {busy && <div className="absolute inset-0 bg-black/60 grid place-items-center"><Loader2 className="animate-spin" /></div>}
      </div>
      <div className="space-y-2">
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => ref.current?.click()} className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white"><Upload size={14} /> {value ? 'Replace' : 'Upload'}</button>
          {value && <button type="button" onClick={() => onChange('')} className="text-xs px-3 py-2 rounded-lg text-red-300 hover:bg-red-500/10">Remove</button>}
        </div>
        <p className="text-[11px] text-white/35">JPG/PNG/WebP, up to 10 MB. The old file is deleted automatically after you save.</p>
        {err && <p className="text-xs text-red-300">{err}</p>}
      </div>
    </div>
  )
}

export function ImagesField({ value, onChange, token }) {
  const arr = Array.isArray(value) ? value.filter(Boolean) : []
  const ref = useRef(null)
  const [busy, setBusy] = useState(0)
  const [err, setErr] = useState('')
  const pick = async (files) => {
    const list = Array.from(files || [])
    if (!list.length) return
    setBusy(list.length); setErr('')
    const urls = []
    for (const f of list) {
      try { urls.push(await uploadFile(f, token)) } catch (e) { setErr(e.message) }
      setBusy((b) => b - 1)
    }
    onChange([...arr, ...urls])
  }
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= arr.length) return
    const next = [...arr];[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {arr.map((u, i) => (
          <div key={u + i} className="group relative aspect-video rounded-xl overflow-hidden bg-white/[0.04] border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fileUrl(u)} alt="" className="w-full h-full object-cover" />
            {i === 0 && <span className="absolute top-1.5 left-1.5 text-[10px] px-1.5 py-0.5 rounded bg-black/60 text-white">Cover</span>}
            <div className="absolute inset-x-0 bottom-0 p-1.5 flex justify-between bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex gap-1">
                <button type="button" aria-label="Move left" onClick={() => move(i, -1)} className="p-1 rounded bg-black/50 text-white"><ChevronLeft size={14} /></button>
                <button type="button" aria-label="Move right" onClick={() => move(i, 1)} className="p-1 rounded bg-black/50 text-white"><ChevronRight size={14} /></button>
              </div>
              <button type="button" aria-label="Remove image" onClick={() => onChange(arr.filter((_, j) => j !== i))} className="p-1 rounded bg-red-500/80 text-white"><X size={14} /></button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => ref.current?.click()} className="aspect-video rounded-xl border border-dashed border-white/20 hover:border-cyan-300/60 text-white/50 hover:text-cyan-200 grid place-items-center text-xs transition">
          {busy ? <span className="inline-flex items-center gap-2"><Loader2 size={16} className="animate-spin" /> Uploading {busy}…</span> : <span className="inline-flex flex-col items-center gap-1"><ImagePlus size={20} /> Add screenshots</span>}
        </button>
      </div>
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => { pick(e.target.files); e.target.value = '' }} />
      <p className="mt-2 text-[11px] text-white/35">Optional. The first image becomes the card cover. Leave empty for an auto-generated cover.</p>
      {err && <p className="text-xs text-red-300 mt-1">{err}</p>}
    </div>
  )
}
