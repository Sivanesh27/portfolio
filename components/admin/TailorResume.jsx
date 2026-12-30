'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Upload, FileText, Wand2, Loader2, Download, FileDown, Copy, Check, RotateCcw, Plus, Undo2, Redo2,
  Bold, Italic, Underline, List, Link2, Eraser, ShieldCheck, AlertTriangle, X, ClipboardPaste,
} from 'lucide-react'
import { api } from '@/lib/api'
import { scoreResume } from '@/backend/src/ats.js'
import ResumeDocument from '@/components/resume/ResumeDocument'

/* Tailor the resume to a job description.
   Nothing on this screen is saved anywhere: the job description, the tailored
   resume and the scores live only in this browser tab. */

const RESUME_CSS = `
.resume-doc{font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff;font-size:10.5pt;line-height:1.32}
.resume-doc h1{font-size:22pt;font-weight:700;text-align:center;margin:0 0 2px}
.resume-doc .contact{text-align:center;font-size:10pt}
.resume-doc h2{font-size:12pt;font-weight:700;text-transform:uppercase;border-bottom:1.2px solid #000;margin:10px 0 4px;padding-bottom:1px}
.resume-doc .row{display:flex;justify-content:space-between;gap:12px;font-weight:700}
.resume-doc .sub{font-style:italic}
.resume-doc ul{margin:2px 0 4px;padding-left:18px;list-style:disc}
.resume-doc li{margin:1px 0}
.resume-doc a{color:#1155cc}
.resume-doc p{margin:2px 0}
.resume-doc .item{margin-bottom:4px}
.resume-doc .item,.resume-doc li{break-inside:avoid}
@page{size:A4;margin:12mm 13mm}
body{margin:0;background:#fff}`

const ACCEPT = '.pdf,.docx,.doc,.txt,.md,.rtf,.html,image/*'
const safeName = (s) => String(s || '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40)

function ScoreRing({ value = 0, label }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  const color = v >= 90 ? '#10B981' : v >= 75 ? '#F59E0B' : '#EF4444'
  const c = 2 * Math.PI * 34
  return (
    <div className="flex flex-col items-center">
      <svg width="88" height="88" viewBox="0 0 88 88" aria-label={`${label}: ${v}`}>
        <circle cx="44" cy="44" r="34" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="8" />
        <circle cx="44" cy="44" r="34" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} transform="rotate(-90 44 44)" style={{ transition: 'stroke-dashoffset .6s' }} />
        <text x="44" y="50" textAnchor="middle" fontSize="20" fontWeight="800" fill={color}>{v}</text>
      </svg>
      <span className="text-xs opacity-60 mt-1">{label}</span>
    </div>
  )
}

export default function TailorResume({ data, token, notify, onAuthFail }) {
  const [jd, setJd] = useState('')
  const [fileName, setFileName] = useState('')
  const [busy, setBusy] = useState('') // extract | ocr | tailor
  const [ocrPct, setOcrPct] = useState(0)
  const [result, setResult] = useState(null) // server response
  const [tdata, setTdata] = useState(null) // tailored resume data (editable source)
  const [live, setLive] = useState(null) // live score while editing
  const [edited, setEdited] = useState(false)
  const [copied, setCopied] = useState(false)
  const [drag, setDrag] = useState(false)
  const editorRef = useRef(null)
  const genRef = useRef(null)
  const fileRef = useRef(null)
  const timer = useRef(0)

  const fail = (e) => { if (!onAuthFail(e)) notify(e.message || 'Something went wrong', false) }

  // Warn before leaving: nothing here is saved.
  useEffect(() => {
    if (!result) return
    const h = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [result])

  // Put freshly generated HTML into the editor whenever the tailored data changes.
  useEffect(() => {
    if (!tdata || !editorRef.current || !genRef.current) return
    editorRef.current.innerHTML = genRef.current.innerHTML
    setEdited(false)
    rescore()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tdata])

  const rescore = () => {
    if (!result || !editorRef.current) return
    setLive(scoreResume(editorRef.current.innerText, result.keywords, { jobTitle: result.jobTitle }))
  }
  const onInput = () => {
    setEdited(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(rescore, 400)
  }

  // ---------------------------------------------------------- reading the JD
  const readFile = async (file) => {
    if (!file) return
    if (file.size > 10 * 1024 * 1024) return notify('File is over 10 MB', false)
    setFileName(file.name)
    try {
      if (file.type.startsWith('image/')) {
        setBusy('ocr'); setOcrPct(0)
        const { createWorker } = await import('tesseract.js')
        const worker = await createWorker('eng', 1, {
          logger: (m) => { if (m.status === 'recognizing text') setOcrPct(Math.round(m.progress * 100)) },
        })
        const { data: { text } } = await worker.recognize(file)
        await worker.terminate()
        if (!text.trim()) throw new Error('No readable text found in the image. Try a sharper screenshot.')
        setJd(text.trim())
      } else if (/\.(txt|md)$/i.test(file.name) || file.type === 'text/plain') {
        setJd((await file.text()).trim())
      } else {
        setBusy('extract')
        const form = new FormData()
        form.append('file', file)
        const r = await api('/api/tailor/extract', { method: 'POST', token, form })
        if (r.scanned) throw new Error('This PDF is a scanned image with no text layer. Upload a screenshot or photo of it instead, and it will be read with OCR.')
        setJd(r.text)
      }
      notify('Job description loaded. Check it, then tailor.')
    } catch (e) { fail(e) } finally { setBusy('') }
  }

  const onDrop = (e) => {
    e.preventDefault(); setDrag(false)
    const f = e.dataTransfer.files?.[0]
    if (f) readFile(f)
    else { const t = e.dataTransfer.getData('text'); if (t) setJd(t) }
  }

  const paste = async () => {
    try { const t = await navigator.clipboard.readText(); if (t) setJd(t) } catch { notify('Clipboard blocked; paste with Ctrl+V', false) }
  }

  // ---------------------------------------------------------- tailoring
  const tailor = async () => {
    if (jd.trim().length < 80) return notify('Paste the full job description (at least a few lines)', false)
    if (result && edited && !confirm('Tailor again? Your edits to the current version will be replaced.')) return
    setBusy('tailor')
    try {
      const r = await api('/api/tailor', { method: 'POST', token, body: { jd } })
      setResult(r)
      setTdata(r.data)
      if (r.source === 'built-in') notify('Tailored with the built-in engine (no AI key worked). Add GROQ_API_KEY on Render for full rewriting.', false)
      else notify(`Tailored. ATS score ${r.before} → ${r.after.score}`)
    } catch (e) { fail(e) } finally { setBusy('') }
  }

  const addKeyword = (k) => {
    if (edited && !confirm('Adding rebuilds the document from the tailored version, so manual edits will be lost. Continue?')) return
    const label = k.length <= 4 ? k.toUpperCase() : k.replace(/\b[a-z]/g, (c) => c.toUpperCase())
    setTdata((d) => {
      const skills = [...(d.skills || [])]
      const i = skills.findIndex((g) => /core|competenc|relevant/i.test(g.title))
      if (i >= 0) skills[i] = { ...skills[i], items: [...skills[i].items, label] }
      else skills.unshift({ title: 'Core Competencies', items: [label] })
      return { ...d, skills }
    })
    setResult((r) => ({ ...r, unsupported: r.unsupported.filter((x) => x !== k) }))
  }

  const reset = () => {
    if ((result || jd) && !confirm('Clear the job description and tailored resume? Nothing is saved, so this cannot be undone.')) return
    setJd(''); setFileName(''); setResult(null); setTdata(null); setLive(null); setEdited(false)
  }

  // ---------------------------------------------------------- exports
  const docName = () => [safeName(data?.profile?.name) || 'Resume', safeName(result?.company), 'Resume'].filter(Boolean).join('_')

  const html = () => editorRef.current?.innerHTML || ''

  const downloadPdf = () => {
    const iframe = document.createElement('iframe')
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
    document.body.appendChild(iframe)
    const doc = iframe.contentDocument
    doc.open()
    doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>${docName()}</title><style>${RESUME_CSS}</style></head><body><div class="resume-doc">${html()}</div></body></html>`)
    doc.close()
    const go = () => {
      iframe.contentWindow.focus()
      iframe.contentWindow.print()
      setTimeout(() => iframe.remove(), 1500)
    }
    if (doc.readyState === 'complete') setTimeout(go, 150)
    else iframe.onload = go
  }

  const downloadWord = () => {
    const page = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${docName()}</title><style>${RESUME_CSS}.resume-doc .row{display:block}</style></head><body><div class="resume-doc">${html()}</div></body></html>`
    const blob = new Blob(['\ufeff', page], { type: 'application/msword' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${docName()}.doc`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(editorRef.current?.innerText || '')
      setCopied(true); setTimeout(() => setCopied(false), 1500)
    } catch { notify('Clipboard blocked', false) }
  }

  const cmd = (c, v) => { editorRef.current?.focus(); document.execCommand(c, false, v); onInput() }
  const tools = [
    [Undo2, 'Undo', () => cmd('undo')], [Redo2, 'Redo', () => cmd('redo')], null,
    [Bold, 'Bold', () => cmd('bold')], [Italic, 'Italic', () => cmd('italic')], [Underline, 'Underline', () => cmd('underline')], null,
    [List, 'Bullets', () => cmd('insertUnorderedList')],
    [Link2, 'Link', () => { const u = prompt('Link URL'); if (u) cmd('createLink', u) }], [Eraser, 'Clear formatting', () => cmd('removeFormat')],
  ]

  const score = live || result?.after
  const words = useMemo(() => jd.trim().split(/\s+/).filter(Boolean).length, [jd])

  return (
    <div className="space-y-6">
      {tdata && <div ref={genRef} hidden><ResumeDocument data={tdata} ats /></div>}

      <div className="flex items-start gap-3 p-4 rounded-2xl border border-emerald-300/30 bg-emerald-400/[0.06] text-sm">
        <ShieldCheck size={18} className="text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-white/70">
          Private and temporary: the job description and tailored resume are <b className="text-white">never saved</b> to your database. They exist only in this tab, so download before you leave. The AI only rewords your real portfolio facts. It never invents experience.
        </p>
      </div>

      {/* ---------------------------------------------------------- step 1 */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-semibold text-white/70">1. Job description</h2>
          <div className="flex gap-2">
            <button onClick={paste} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15"><ClipboardPaste size={14} /> Paste</button>
            {(jd || result) && <button onClick={reset} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-white/60 hover:bg-white/10"><RotateCcw size={14} /> Start over</button>}
          </div>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          className={`rounded-2xl border-2 border-dashed transition ${drag ? 'border-cyan-300 bg-cyan-300/[0.06]' : 'border-white/10'}`}
        >
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the job description here, or drop a PDF, Word, text file or screenshot…"
            className="w-full min-h-[200px] bg-transparent p-4 text-sm outline-none resize-y placeholder:text-white/30"
          />
          <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-t border-white/10">
            <input ref={fileRef} type="file" accept={ACCEPT} hidden onChange={(e) => { readFile(e.target.files?.[0]); e.target.value = '' }} />
            <button onClick={() => fileRef.current?.click()} disabled={!!busy} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-50">
              {busy === 'extract' || busy === 'ocr' ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} Upload file
            </button>
            <span className="text-xs text-white/40">PDF · Word (.docx) · TXT · JPG/PNG screenshot</span>
            {busy === 'ocr' && <span className="text-xs text-cyan-300">Reading image… {ocrPct}%</span>}
            {busy === 'extract' && <span className="text-xs text-cyan-300">Reading file…</span>}
            {fileName && !busy && <span className="text-xs text-white/50 inline-flex items-center gap-1"><FileText size={12} />{fileName}</span>}
            <span className="ml-auto text-xs text-white/40">{words} words</span>
          </div>
        </div>

        <button
          onClick={tailor}
          disabled={!!busy || words < 15}
          className="mt-4 inline-flex items-center gap-2 font-semibold px-5 py-3 rounded-xl text-[#0B0F19] bg-gradient-to-r from-cyan-300 to-violet-400 disabled:opacity-50"
        >
          {busy === 'tailor' ? <><Loader2 size={16} className="animate-spin" /> Tailoring… (20-60 s)</> : <><Wand2 size={16} /> {result ? 'Tailor again' : 'Tailor my resume'}</>}
        </button>
      </section>

      {/* ---------------------------------------------------------- step 2 */}
      {result && (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-white/70">2. ATS match{result.jobTitle ? ` for “${result.jobTitle}”` : ''}{result.company ? ` at ${result.company}` : ''}</h2>
          <div className="grid lg:grid-cols-[auto_1fr] gap-5 p-5 rounded-2xl border border-white/[0.08] bg-white/[0.02]">
            <div className="flex gap-5 justify-center">
              <ScoreRing value={result.before} label="Original" />
              <ScoreRing value={score?.score} label={live && edited ? 'Now (live)' : 'Tailored'} />
            </div>
            <div className="space-y-3 min-w-0">
              <div>
                <div className="text-xs text-white/50 mb-1.5">Matched keywords ({score?.matched.length})</div>
                <div className="flex flex-wrap gap-1.5">
                  {score?.matched.map((k) => <span key={k} className="text-xs px-2 py-0.5 rounded-full bg-emerald-400/15 text-emerald-300">{k}</span>)}
                </div>
              </div>
              {result.unsupported?.length > 0 && (
                <div>
                  <div className="text-xs text-white/50 mb-1.5 flex items-center gap-1.5">
                    <AlertTriangle size={12} className="text-amber-300" /> Missing: not found anywhere in your portfolio. Add one <b className="text-white/80">only if you really have it</b>.
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.unsupported.map((k) => (
                      <button key={k} onClick={() => addKeyword(k)} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-200 hover:bg-amber-400/20">
                        <Plus size={11} /> {k}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {score && score.score < 90 && (
                <p className="text-xs text-white/50">
                  Below 90 means the job asks for skills your portfolio doesn’t show. The honest ways up: add skills you truly have (above), mention them in a bullet, or add the project that used them in the admin and tailor again.
                </p>
              )}
              <p className="text-[11px] text-white/35">Engine: {result.source}. Score = weighted keyword coverage (80%) + structure checks (20%), the way Jobscan-style ATS checkers grade.</p>
            </div>
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- step 3 */}
      {result && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h2 className="text-sm font-semibold text-white/70">3. Review, edit &amp; download</h2>
            <div className="flex flex-wrap gap-2">
              <button onClick={copyText} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15">{copied ? <Check size={15} /> : <Copy size={15} />} Copy text</button>
              <button onClick={downloadWord} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15"><FileDown size={15} /> Word</button>
              <button onClick={downloadPdf} className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg text-[#0B0F19] bg-gradient-to-r from-cyan-300 to-violet-400"><Download size={15} /> PDF</button>
            </div>
          </div>

          <div className="sticky top-[104px] lg:top-14 z-20 flex flex-wrap gap-0.5 p-1.5 rounded-t-xl bg-[#1a2035] border border-white/10 border-b-0">
            {tools.map((t, i) => t ? (
              <button key={i} type="button" title={t[1]} aria-label={t[1]} onMouseDown={(e) => e.preventDefault()} onClick={t[2]} className="p-2 rounded-md text-white/70 hover:text-white hover:bg-white/10">
                {(() => { const I = t[0]; return <I size={16} /> })()}
              </button>
            ) : <span key={i} className="w-px my-1.5 mx-1 bg-white/10" />)}
            {edited && (
              <button onClick={() => confirm('Discard your edits and go back to the tailored version?') && setTdata((d) => ({ ...d }))} className="ml-auto inline-flex items-center gap-1 text-xs text-amber-300 px-2 hover:underline">
                <X size={12} /> Discard edits
              </button>
            )}
          </div>
          <div className="bg-neutral-300 rounded-b-xl p-2 sm:p-6 overflow-x-auto">
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              spellCheck
              onInput={onInput}
              className="resume-doc mx-auto bg-white shadow-xl outline-none w-[210mm] max-w-none min-h-[297mm] px-[14mm] py-[12mm]"
            />
          </div>
          <p className="mt-2 text-xs text-white/40">PDF opens the print dialog: choose “Save as PDF”. The PDF has real selectable text, which is what ATS systems read. Word downloads a .doc that opens in Word or Google Docs.</p>
        </section>
      )}
    </div>
  )
}
