'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Bold, Italic, Underline, List, ListOrdered, Heading2, Link2, Undo2, Redo2, Eraser, RefreshCw, Save, Printer,
  Upload, Trash2, Loader2, FileText, AlignLeft, AlignCenter, AlignRight, Minus,
} from 'lucide-react'
import { api, API_URL } from '@/lib/api'
import ResumeDocument from '@/components/resume/ResumeDocument'

const MODES = [
  { id: 'generated', title: 'Auto from portfolio', text: 'Always matches what is on the site. Updates itself when you edit projects, experience, etc.' },
  { id: 'custom', title: 'My edited version', text: 'The document you edit below, like a Word file. Use "Rebuild" to pull in new portfolio changes.' },
  { id: 'pdf', title: 'Uploaded PDF', text: 'Visitors download the exact PDF you upload. Uploading a new one deletes the old one.' },
]

export default function ResumeEditor({ data, token, notify, onAuthFail, onChanged }) {
  const resume = data.resume || {}
  const [mode, setMode] = useState(resume.mode || 'generated')
  const [busy, setBusy] = useState('')
  const [edited, setEdited] = useState(false)
  const editorRef = useRef(null)
  const genRef = useRef(null)
  const fileRef = useRef(null)

  // Fill the editor once: saved document, or a fresh one built from the data.
  useEffect(() => {
    if (!editorRef.current) return
    editorRef.current.innerHTML = resume.html || genRef.current?.innerHTML || ''
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const run = async (label, fn) => {
    setBusy(label)
    try { await fn() } catch (e) { if (!onAuthFail(e)) notify(e.message, false) } finally { setBusy('') }
  }

  const saveMode = (m) => run('mode', async () => {
    if (m === 'pdf' && !resume.pdfFileId) { notify('Upload a PDF first', false); return }
    const r = await api('/api/resume', { method: 'PUT', token, body: { mode: m } })
    setMode(m); onChanged(r); notify('Resume source updated')
  })

  const saveDoc = () => run('save', async () => {
    const html = editorRef.current.innerHTML
    const r = await api('/api/resume', { method: 'PUT', token, body: { html, mode: 'custom' } })
    setMode('custom'); setEdited(false); onChanged(r); notify('Resume saved — visitors now get this version')
  })

  const rebuild = () => {
    if (edited || resume.html) {
      if (!confirm('Replace the document with a fresh copy built from your current portfolio data? Manual edits in the editor will be lost (until you save, the live version is unchanged).')) return
    }
    editorRef.current.innerHTML = genRef.current.innerHTML
    setEdited(true)
  }

  const uploadPdf = (file) => file && run('upload', async () => {
    const form = new FormData()
    form.append('file', file)
    const r = await api('/api/resume/pdf', { method: 'POST', token, form })
    setMode('pdf'); onChanged(r); notify('PDF uploaded — the old one was deleted')
  })

  const removePdf = () => confirm('Delete the uploaded PDF?') && run('remove', async () => {
    const r = await api('/api/resume/pdf', { method: 'DELETE', token })
    setMode(r.mode); onChanged(r); notify('PDF deleted')
  })

  const cmd = (c, v) => { editorRef.current?.focus(); document.execCommand(c, false, v); setEdited(true) }
  const tools = [
    [Undo2, 'Undo', () => cmd('undo')], [Redo2, 'Redo', () => cmd('redo')], null,
    [Bold, 'Bold', () => cmd('bold')], [Italic, 'Italic', () => cmd('italic')], [Underline, 'Underline', () => cmd('underline')], null,
    [Heading2, 'Section heading', () => cmd('formatBlock', 'h2')], [AlignLeft, 'Paragraph', () => cmd('formatBlock', 'p')],
    [List, 'Bullets', () => cmd('insertUnorderedList')], [ListOrdered, 'Numbered list', () => cmd('insertOrderedList')], null,
    [AlignLeft, 'Align left', () => cmd('justifyLeft')], [AlignCenter, 'Centre', () => cmd('justifyCenter')], [AlignRight, 'Align right', () => cmd('justifyRight')], null,
    [Link2, 'Link', () => { const u = prompt('Link URL'); if (u) cmd('createLink', u) }], [Minus, 'Line', () => cmd('insertHorizontalRule')], [Eraser, 'Clear formatting', () => cmd('removeFormat')],
  ]

  return (
    <div className="space-y-6">
      {/* hidden: the auto-generated version, used for "Rebuild" */}
      <div ref={genRef} hidden><ResumeDocument data={data} /></div>

      <section>
        <h2 className="text-sm font-semibold text-white/70 mb-3">What visitors download</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {MODES.map((m) => (
            <button key={m.id} onClick={() => saveMode(m.id)} disabled={!!busy} className={`text-left p-4 rounded-2xl border transition ${mode === m.id ? 'border-cyan-300/60 bg-cyan-300/[0.07]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'}`}>
              <div className="flex items-center gap-2 font-semibold text-sm">
                <span className={`w-3.5 h-3.5 rounded-full border-2 ${mode === m.id ? 'border-cyan-300 bg-cyan-300' : 'border-white/30'}`} />{m.title}
              </div>
              <p className="text-xs text-white/50 mt-1.5 leading-relaxed">{m.text}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] flex flex-wrap items-center gap-3">
        <FileText size={18} className="text-cyan-300" />
        <div className="flex-1 min-w-[180px] text-sm">
          {resume.pdfFileId ? (
            <>Uploaded: <a className="text-cyan-300 underline" href={`${API_URL}/api/resume/download`} target="_blank" rel="noopener noreferrer">{resume.pdfName || 'resume.pdf'}</a></>
          ) : <span className="text-white/50">No PDF uploaded</span>}
        </div>
        <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => { uploadPdf(e.target.files?.[0]); e.target.value = '' }} />
        <button onClick={() => fileRef.current?.click()} disabled={!!busy} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15">
          {busy === 'upload' ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} {resume.pdfFileId ? 'Replace PDF' : 'Upload PDF'}
        </button>
        {resume.pdfFileId && <button onClick={removePdf} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg text-red-300 hover:bg-red-500/10"><Trash2 size={15} /> Delete</button>}
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="text-sm font-semibold text-white/70">Resume editor <span className="font-normal text-white/40">— click anywhere on the page and type</span></h2>
          <div className="flex flex-wrap gap-2">
            <button onClick={rebuild} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15"><RefreshCw size={15} /> Rebuild from portfolio</button>
            <a href="/resume?print=1" target="_blank" className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15"><Printer size={15} /> Live PDF</a>
            <button onClick={saveDoc} disabled={!!busy} className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg text-[#0B0F19] bg-gradient-to-r from-cyan-300 to-violet-400 disabled:opacity-60">
              {busy === 'save' ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save & use this
            </button>
          </div>
        </div>

        <div className="sticky top-[104px] lg:top-14 z-20 flex flex-wrap gap-0.5 p-1.5 rounded-t-xl bg-[#1a2035] border border-white/10 border-b-0">
          {tools.map((t, i) =>
            t ? (
              <button key={i} type="button" title={t[1]} aria-label={t[1]} onMouseDown={(e) => e.preventDefault()} onClick={t[2]} className="p-2 rounded-md text-white/70 hover:text-white hover:bg-white/10">
                {(() => { const I = t[0]; return <I size={16} /> })()}
              </button>
            ) : <span key={i} className="w-px my-1.5 mx-1 bg-white/10" />,
          )}
          {edited && <span className="ml-auto self-center text-xs text-amber-300 pr-2">Unsaved edits</span>}
        </div>
        <div className="bg-neutral-300 rounded-b-xl p-2 sm:p-6 overflow-x-auto">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            spellCheck
            onInput={() => setEdited(true)}
            className="resume-doc mx-auto bg-white shadow-xl outline-none w-[210mm] max-w-none min-h-[297mm] px-[14mm] py-[12mm]"
          />
        </div>
        <p className="mt-2 text-xs text-white/40">Tip: "Live PDF" opens the version visitors get, with the print dialog — choose “Save as PDF”. Save first to include your latest edits.</p>
      </section>
    </div>
  )
}
