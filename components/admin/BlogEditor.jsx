'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered, Link2, Undo2, Redo2, Eraser, Save, Plus, Trash2,
  Loader2, AlignLeft, AlignCenter, AlignRight, AlignJustify, Minus, ImagePlus, Quote, Code2, Table, Indent, Outdent,
  ArrowLeft, Eye, PenLine, Star, ExternalLink, ArrowUp, ArrowDown, Highlighter, Baseline, Image as ImageIcon,
} from 'lucide-react'
import { api, API_URL, fileUrl } from '@/lib/api'
import { colorFor } from '@/lib/theme'
import { formatDate } from '@/lib/blog'
import { Label, TextField, TagsField, BoolField, ColorField, ImageField, uploadFile, inputCls } from './fields'

const BLANK = { title: '', excerpt: '', tags: [], cover: '', color: '', featured: false, published: true, date: '', html: '' }

// Stored HTML keeps "/api/files/<id>" so it survives an API host change; the editor needs full URLs.
const toEditor = (html) => String(html || '').replace(/(src=")(\/api\/files\/)/g, `$1${API_URL}$2`)
const fromEditor = (root) => {
  const clone = root.cloneNode(true)
  clone.querySelectorAll('[contenteditable]').forEach((n) => n.removeAttribute('contenteditable'))
  clone.querySelectorAll('.is-selected').forEach((n) => n.classList.remove('is-selected'))
  let html = clone.innerHTML
  if (API_URL) html = html.split(`${API_URL}/api/files/`).join('/api/files/')
  return html.replace(/<p><br><\/p>\s*$/, '')
}
const lockFigures = (root) =>
  root.querySelectorAll('figure').forEach((f) => {
    f.setAttribute('contenteditable', 'false')
    let cap = f.querySelector('figcaption')
    if (!cap) { cap = document.createElement('figcaption'); f.appendChild(cap) }
    cap.setAttribute('contenteditable', 'true')
  })

/* ===================================================================== list */
export default function BlogEditor({ token, notify, onAuthFail }) {
  const [posts, setPosts] = useState(null)
  const [editing, setEditing] = useState(null) // post object or BLANK

  const cb = useRef({ notify, onAuthFail })
  cb.current = { notify, onAuthFail }
  const load = useCallback(async () => {
    try { setPosts(await api('/api/blogs?all=1', { token })) } catch (e) { if (!cb.current.onAuthFail(e)) cb.current.notify(e.message, false) }
  }, [token])
  useEffect(() => { load() }, [load])

  const open = async (p) => {
    try { setEditing(await api(`/api/blogs/${p.slug}`, { token })) } catch (e) { if (!onAuthFail(e)) notify(e.message, false) }
  }
  const remove = async (p) => {
    if (!confirm(`Delete "${p.title}"? Its images are removed too.`)) return
    try { await api(`/api/blogs/${p._id}`, { method: 'DELETE', token }); notify('Post deleted'); load() } catch (e) { if (!onAuthFail(e)) notify(e.message, false) }
  }

  if (editing) {
    return <PostEditor initial={editing} token={token} notify={notify} onAuthFail={onAuthFail} onClose={() => { setEditing(null); load() }} />
  }

  return (
    <div className="space-y-3">
      <button onClick={() => setEditing({ ...BLANK })} className="w-full py-4 rounded-2xl border border-dashed border-slate-200 hover:border-indigo-400 text-slate-500 hover:text-indigo-700 inline-flex items-center justify-center gap-2 text-sm transition">
        <Plus size={16} /> Write a new post
      </button>
      {posts === null && <div className="py-10 grid place-items-center"><Loader2 className="animate-spin text-indigo-600" /></div>}
      {posts?.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No posts yet.</p>}
      {posts?.map((p, i) => (
        <div key={p._id} className="flex items-center gap-3 p-3 sm:p-4 rounded-2xl border border-slate-200 bg-white">
          <button onClick={() => open(p)} className="flex-1 min-w-0 flex items-center gap-3 text-left">
            {p.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fileUrl(p.cover)} alt="" className="w-14 h-10 rounded-lg object-cover shrink-0" />
            ) : (
              <span className="w-14 h-10 rounded-lg shrink-0 grid place-items-center" style={{ background: `${colorFor(p, i)}22`, color: colorFor(p, i) }}><PenLine size={16} /></span>
            )}
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-semibold text-sm">
                <span className="truncate">{p.title || 'Untitled'}</span>
                {p.featured && <Star size={13} className="text-amber-500 shrink-0" fill="currentColor" />}
              </span>
              <span className="block text-xs text-slate-400">
                {formatDate(p.date)} · {p.readMins} min · {p.published ? <span className="text-emerald-600">Published</span> : <span className="text-amber-600">Draft</span>}
              </span>
            </span>
          </button>
          {p.published && <a href={`/blog/${p.slug}`} target="_blank" title="View" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"><ExternalLink size={15} /></a>}
          <button onClick={() => remove(p)} title="Delete" className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button>
        </div>
      ))}
      <p className="text-xs text-slate-400 text-center">Featured posts appear on the home page. All published posts appear on /blog.</p>
    </div>
  )
}

/* =================================================================== editor */
function PostEditor({ initial, token, notify, onAuthFail, onClose }) {
  const [meta, setMeta] = useState(() => ({ ...BLANK, ...initial, date: (initial.date || new Date().toISOString()).slice(0, 10) }))
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState(false)
  const [uploading, setUploading] = useState(0)
  const [selFig, setSelFig] = useState(null)
  const [figPos, setFigPos] = useState(null)
  const [previewHtml, setPreviewHtml] = useState('')
  const ed = useRef(null)
  const wrap = useRef(null)
  const range = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    ed.current.innerHTML = toEditor(initial.html)
    lockFigures(ed.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const set = (k, v) => { setMeta((m) => ({ ...m, [k]: v })); setDirty(true) }

  /* ----- selection memory, so toolbar clicks / uploads insert at the cursor */
  const remember = () => {
    const s = window.getSelection()
    if (s.rangeCount && ed.current.contains(s.anchorNode)) range.current = s.getRangeAt(0).cloneRange()
  }
  const restore = () => {
    ed.current.focus()
    const s = window.getSelection()
    if (range.current) { s.removeAllRanges(); s.addRange(range.current) }
    else { const r = document.createRange(); r.selectNodeContents(ed.current); r.collapse(false); s.removeAllRanges(); s.addRange(r) }
  }
  const cmd = (c, v) => { restore(); document.execCommand(c, false, v); remember(); setDirty(true) }
  const insert = (html) => { restore(); document.execCommand('insertHTML', false, html); lockFigures(ed.current); remember(); setDirty(true) }

  /* ----------------------------------------------------------- images */
  const insertImages = async (files) => {
    const list = Array.from(files || []).filter((f) => f.type.startsWith('image/'))
    if (!list.length) return
    setUploading(list.length)
    for (const f of list) {
      try {
        const url = await uploadFile(f, token)
        insert(`<figure class="align-center size-l"><img src="${fileUrl(url)}" alt=""><figcaption></figcaption></figure><p><br></p>`)
      } catch (e) { if (!onAuthFail(e)) notify(e.message, false) }
      setUploading((n) => n - 1)
    }
  }

  const placeFigToolbar = useCallback((fig) => {
    if (!fig || !wrap.current) return setFigPos(null)
    const a = fig.getBoundingClientRect(), b = wrap.current.getBoundingClientRect()
    setFigPos({ top: a.top - b.top, left: a.left - b.left + a.width / 2 })
  }, [])

  const selectFig = (fig) => {
    ed.current.querySelectorAll('figure.is-selected').forEach((f) => f !== fig && f.classList.remove('is-selected'))
    if (fig) fig.classList.add('is-selected')
    setSelFig(fig)
    placeFigToolbar(fig)
  }

  useEffect(() => {
    if (!selFig) return
    const re = () => placeFigToolbar(selFig)
    window.addEventListener('scroll', re, true); window.addEventListener('resize', re)
    return () => { window.removeEventListener('scroll', re, true); window.removeEventListener('resize', re) }
  }, [selFig, placeFigToolbar])

  const figSet = (group, cls) => {
    if (!selFig) return
    const all = group === 'align' ? ['align-left', 'align-center', 'align-right'] : ['size-s', 'size-m', 'size-l', 'size-full']
    selFig.classList.remove(...all); selFig.classList.add(cls)
    if (cls === 'size-full') { selFig.classList.remove('align-left', 'align-right'); selFig.classList.add('align-center') }
    setDirty(true)
    requestAnimationFrame(() => placeFigToolbar(selFig))
  }
  const figMove = (dir) => {
    if (!selFig) return
    const sib = dir < 0 ? selFig.previousElementSibling : selFig.nextElementSibling
    if (!sib) return
    if (dir < 0) sib.before(selFig); else sib.after(selFig)
    setDirty(true)
    requestAnimationFrame(() => { selFig.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); placeFigToolbar(selFig) })
  }
  const figDelete = () => { selFig?.remove(); selectFig(null); setDirty(true) }
  const figCover = () => {
    const src = selFig?.querySelector('img')?.getAttribute('src') || ''
    set('cover', API_URL ? src.replace(API_URL, '') : src); notify('Set as cover image')
  }

  /* ----------------------------------------------------------- toolbar */
  const block = (e) => {
    const v = e.target.value
    if (v === 'pre') insert(`<pre><code>${window.getSelection().toString() || 'code'}</code></pre><p><br></p>`)
    else cmd('formatBlock', v)
    e.target.value = ''
  }
  const link = () => { remember(); const u = prompt('Link URL (https://…)'); if (u) cmd('createLink', /^(https?:|mailto:|\/|#)/i.test(u) ? u : `https://${u}`) }
  const table = () => {
    const spec = prompt('Table size: rows x columns', '3x3')
    const m = spec?.match(/(\d+)\s*[x×*,]\s*(\d+)/i)
    if (!m) return
    const r = Math.min(+m[1], 30), c = Math.min(+m[2], 10)
    const head = `<tr>${'<th>Heading</th>'.repeat(c)}</tr>`
    const body = Array.from({ length: Math.max(r - 1, 1) }, () => `<tr>${'<td>&nbsp;</td>'.repeat(c)}</tr>`).join('')
    insert(`<table><thead>${head}</thead><tbody>${body}</tbody></table><p><br></p>`)
  }

  const T = (Icon, title, fn) => ({ Icon, title, fn })
  const tools = [
    T(Undo2, 'Undo (Ctrl+Z)', () => cmd('undo')), T(Redo2, 'Redo (Ctrl+Y)', () => cmd('redo')), null,
    'block', null,
    T(Bold, 'Bold (Ctrl+B)', () => cmd('bold')), T(Italic, 'Italic (Ctrl+I)', () => cmd('italic')),
    T(Underline, 'Underline (Ctrl+U)', () => cmd('underline')), T(Strikethrough, 'Strikethrough', () => cmd('strikeThrough')),
    'color', 'highlight', null,
    T(AlignLeft, 'Align left', () => cmd('justifyLeft')), T(AlignCenter, 'Centre', () => cmd('justifyCenter')),
    T(AlignRight, 'Align right', () => cmd('justifyRight')), T(AlignJustify, 'Justify', () => cmd('justifyFull')), null,
    T(List, 'Bullets', () => cmd('insertUnorderedList')), T(ListOrdered, 'Numbering', () => cmd('insertOrderedList')),
    T(Outdent, 'Decrease indent', () => cmd('outdent')), T(Indent, 'Increase indent', () => cmd('indent')), null,
    T(ImagePlus, 'Insert image / diagram', () => { remember(); fileRef.current?.click() }),
    T(Table, 'Insert table', () => { remember(); table() }), T(Link2, 'Link', link),
    T(Quote, 'Quote', () => cmd('formatBlock', 'blockquote')), T(Code2, 'Code block', () => insert(`<pre><code>${window.getSelection().toString() || 'code'}</code></pre><p><br></p>`)),
    T(Minus, 'Divider line', () => insert('<hr><p><br></p>')), T(Eraser, 'Clear formatting', () => { cmd('removeFormat'); cmd('formatBlock', 'p') }),
  ]

  /* -------------------------------------------------------------- save */
  const save = async (publish = meta.published) => {
    if (!meta.title.trim()) { notify('Add a title first', false); return }
    setSaving(true)
    try {
      const body = { ...meta, published: publish, html: fromEditor(ed.current), date: meta.date ? new Date(meta.date).toISOString() : undefined }
      const saved = meta._id
        ? await api(`/api/blogs/${meta._id}`, { method: 'PUT', token, body })
        : await api('/api/blogs', { method: 'POST', token, body })
      setMeta((m) => ({ ...m, _id: saved._id, slug: saved.slug, published: saved.published, cover: saved.cover, excerpt: m.excerpt }))
      setDirty(false)
      notify(saved.published ? 'Published — live on your blog' : 'Draft saved')
    } catch (e) { if (!onAuthFail(e)) notify(e.message, false) } finally { setSaving(false) }
  }

  const back = () => { if (!dirty || confirm('Leave without saving?')) onClose() }

  return (
    <div className="space-y-5">
      {/* action bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={back} className="inline-flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-600"><ArrowLeft size={15} /> All posts</button>
        {dirty && <span className="text-xs text-amber-600">Unsaved changes</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          <button onClick={() => { if (!preview) setPreviewHtml(toEditor(fromEditor(ed.current))); selectFig(null); setPreview((v) => !v) }} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300">
            {preview ? <><PenLine size={15} /> Edit</> : <><Eye size={15} /> Preview</>}
          </button>
          {meta.slug && meta.published && <a href={`/blog/${meta.slug}`} target="_blank" className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300"><ExternalLink size={15} /> View live</a>}
          <button onClick={() => save(false)} disabled={saving} className="text-sm px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 disabled:opacity-60">Save draft</button>
          <button onClick={() => save(true)} disabled={saving} className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg text-white bg-gradient-to-r from-indigo-600 to-teal-600 disabled:opacity-60">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} {meta.published && meta._id ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>

      {/* post settings */}
      <details className="group rounded-2xl border border-slate-200 bg-white" open={!meta._id}>
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-slate-600">Post settings <span className="font-normal text-slate-400">— summary, tags, cover, featured</span></summary>
        <div className="px-4 pb-5 pt-1 grid sm:grid-cols-2 gap-x-4 gap-y-5 border-t border-slate-200">
          <div className="sm:col-span-2 pt-4"><Label hint="Shown on the tile. Leave empty to use the first lines.">Short summary</Label><TextField multiline rows={2} value={meta.excerpt} onChange={(v) => set('excerpt', v)} /></div>
          <div><Label>Tags</Label><TagsField value={meta.tags} onChange={(v) => set('tags', v)} /></div>
          <div><Label>Publish date</Label><input type="date" value={meta.date} onChange={(e) => set('date', e.target.value)} className={inputCls} /></div>
          <div className="sm:col-span-2"><Label hint="Leave empty to use the first image in the post">Cover image</Label><ImageField value={meta.cover} onChange={(v) => set('cover', v)} token={token} /></div>
          <div className="sm:col-span-2"><Label>Accent colour</Label><ColorField value={meta.color} onChange={(v) => set('color', v)} autoColor={colorFor({}, 0)} /></div>
          <div className="sm:col-span-2 flex flex-wrap gap-6">
            <BoolField value={meta.featured} onChange={(v) => set('featured', v)} label="Featured (shown on the home page)" />
          </div>
        </div>
      </details>

      {/* the page */}
      <div ref={wrap} className="relative">
        <div className={`sticky top-[104px] lg:top-14 z-20 flex flex-wrap items-center gap-0.5 p-1.5 rounded-t-xl bg-slate-50 border border-slate-200 border-b-0 ${preview ? 'hidden' : ''}`}>
          {tools.map((t, i) => {
            if (!t) return <span key={i} className="w-px h-6 mx-1 bg-slate-200" />
            if (t === 'block') return (
              <select key={i} defaultValue="" onMouseDown={remember} onChange={block} title="Text style" className="h-8 px-2 rounded-md bg-white border border-slate-200 text-xs text-slate-700 outline-none">
                <option value="" disabled>Style</option>
                <option value="p">Normal text</option><option value="h1">Title</option><option value="h2">Heading 1</option>
                <option value="h3">Heading 2</option><option value="blockquote">Quote</option><option value="pre">Code</option>
              </select>
            )
            if (t === 'color' || t === 'highlight') {
              const I = t === 'color' ? Baseline : Highlighter
              return (
                <label key={i} title={t === 'color' ? 'Text colour' : 'Highlight'} onMouseDown={remember} className="relative p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer">
                  <I size={16} />
                  <input type="color" defaultValue={t === 'color' ? '#4F46E5' : '#FEF08A'} onChange={(e) => cmd(t === 'color' ? 'foreColor' : 'hiliteColor', e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
                </label>
              )
            }
            return (
              <button key={i} type="button" title={t.title} aria-label={t.title} onMouseDown={(e) => e.preventDefault()} onClick={t.fn} className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100">
                <t.Icon size={16} />
              </button>
            )
          })}
          {uploading > 0 && <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-indigo-600 pr-2"><Loader2 size={13} className="animate-spin" /> Uploading {uploading}…</span>}
        </div>

        <div className={`bg-slate-200/70 ${preview ? 'rounded-xl' : 'rounded-b-xl'} p-2 sm:p-8`}>
          <div className="mx-auto max-w-[820px] bg-white rounded-xl shadow-xl px-5 sm:px-14 py-10 sm:py-14">
            {preview ? (
              <>
                <h1 className="font-black tracking-tight leading-[1.08] text-slate-900 mb-4" style={{ fontSize: 'clamp(30px, 5vw, 48px)' }}>{meta.title || 'Untitled'}</h1>
                {meta.excerpt && <p className="text-lg text-slate-500 mb-8">{meta.excerpt}</p>}
                <div className="blog-content" dangerouslySetInnerHTML={{ __html: previewHtml }} />
              </>
            ) : null}
            <div className={preview ? 'hidden' : ''}>
              <textarea
                value={meta.title}
                onChange={(e) => set('title', e.target.value.replace(/\n/g, ''))}
                rows={1}
                placeholder="Post title"
                className="w-full resize-none overflow-hidden font-black tracking-tight leading-[1.1] text-slate-900 placeholder:text-slate-300 outline-none mb-6"
                style={{ fontSize: 'clamp(28px, 5vw, 44px)', fieldSizing: 'content' }}
              />
              <div
                ref={ed}
                contentEditable
                suppressContentEditableWarning
                spellCheck
                data-placeholder="Start writing… Paste or drop images anywhere."
                className="blog-content blog-editor"
                onInput={() => { setDirty(true); remember() }}
                onKeyUp={remember}
                onMouseUp={remember}
                onBlur={remember}
                onClick={(e) => {
                  const fig = e.target.closest?.('figure')
                  if (fig && e.target.tagName !== 'FIGCAPTION') selectFig(fig)
                  else selectFig(null)
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Delete' || e.key === 'Backspace') && selFig && !e.target.closest?.('figcaption')) { e.preventDefault(); figDelete() }
                  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save() }
                  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); link() }
                }}
                onPaste={(e) => {
                  const imgs = Array.from(e.clipboardData?.files || []).filter((f) => f.type.startsWith('image/'))
                  if (imgs.length) { e.preventDefault(); remember(); insertImages(imgs); return }
                  // Keep structure (headings, lists, bold) but drop foreign styling and embedded images.
                  const html = e.clipboardData?.getData('text/html')
                  if (html) {
                    e.preventDefault()
                    const doc = new DOMParser().parseFromString(html, 'text/html')
                    doc.querySelectorAll('script,style,meta,link,img,svg,iframe,o\\:p').forEach((n) => n.remove())
                    doc.body.querySelectorAll('*').forEach((n) => { n.removeAttribute('style'); n.removeAttribute('class'); n.removeAttribute('id') })
                    document.execCommand('insertHTML', false, doc.body.innerHTML)
                    setDirty(true)
                  }
                }}
                onDragOver={(e) => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault() }}
                onDrop={(e) => {
                  const files = e.dataTransfer?.files
                  if (!files?.length) return
                  e.preventDefault()
                  const r = document.caretRangeFromPoint?.(e.clientX, e.clientY)
                  if (r) range.current = r
                  insertImages(files)
                }}
              />
            </div>
          </div>
        </div>

        {/* floating image toolbar */}
        {!preview && selFig && figPos && (
          <div className="absolute z-30 -translate-x-1/2 -translate-y-full flex flex-wrap items-center gap-0.5 p-1 rounded-xl bg-slate-900 text-white shadow-2xl" style={{ top: Math.max(figPos.top - 8, 0), left: figPos.left }} onMouseDown={(e) => e.preventDefault()}>
            {[['align-left', AlignLeft, 'Wrap left'], ['align-center', AlignCenter, 'Centre'], ['align-right', AlignRight, 'Wrap right']].map(([c, I, t]) => (
              <button key={c} title={t} onClick={() => figSet('align', c)} className={`p-1.5 rounded-lg hover:bg-white/15 ${selFig.classList.contains(c) ? 'bg-white/20' : ''}`}><I size={15} /></button>
            ))}
            <span className="w-px h-5 mx-1 bg-white/20" />
            {[['size-s', 'S'], ['size-m', 'M'], ['size-l', 'L'], ['size-full', 'Full']].map(([c, t]) => (
              <button key={c} title={`Size ${t}`} onClick={() => figSet('size', c)} className={`px-2 py-1 rounded-lg text-xs font-semibold hover:bg-white/15 ${selFig.classList.contains(c) ? 'bg-white/20' : ''}`}>{t}</button>
            ))}
            <span className="w-px h-5 mx-1 bg-white/20" />
            <button title="Move up" onClick={() => figMove(-1)} className="p-1.5 rounded-lg hover:bg-white/15"><ArrowUp size={15} /></button>
            <button title="Move down" onClick={() => figMove(1)} className="p-1.5 rounded-lg hover:bg-white/15"><ArrowDown size={15} /></button>
            <button title="Use as cover" onClick={figCover} className="p-1.5 rounded-lg hover:bg-white/15"><ImageIcon size={15} /></button>
            <button title="Delete image" onClick={figDelete} className="p-1.5 rounded-lg hover:bg-red-500/80"><Trash2 size={15} /></button>
          </div>
        )}
      </div>

      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { insertImages(e.target.files); e.target.value = '' }} />
      <p className="text-xs text-slate-400">
        Tips: click an image to wrap text around it, resize, move or caption it. Paste screenshots straight in (Ctrl+V) or drag files onto the page.
        Images are compressed to WebP before upload, and unused ones are cleaned up automatically. Ctrl+S saves.
      </p>
    </div>
  )
}
