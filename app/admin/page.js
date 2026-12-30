'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LogOut, ExternalLink, Save, Plus, Trash2, Copy, ChevronUp, ChevronDown, Loader2, Lock, Check, AlertTriangle,
  User, FolderKanban, Briefcase, BookOpen, Wrench, GraduationCap, BarChart3, Trophy, Users, Feather, FileText, Settings, PenLine, Wand2, Inbox, LineChart,
} from 'lucide-react'
import { api, API_URL, fileUrl } from '@/lib/api'
import { colorFor } from '@/lib/theme'
import { SCHEMA, clean } from '@/components/admin/schema'
import {
  Label, TextField, LinesField, TagsField, BoolField, SelectField, ColorField, ImageField, ImagesField, inputCls,
} from '@/components/admin/fields'
import ResumeEditor from '@/components/admin/ResumeEditor'
import BlogEditor from '@/components/admin/BlogEditor'
import TailorResume from '@/components/admin/TailorResume'
import Messages from '@/components/admin/Messages'
import Stats from '@/components/admin/Stats'

const TOKEN_KEY = 'portfolio-admin-token'
const ICONS = { blog: PenLine, profile: User, projects: FolderKanban, experience: Briefcase, publications: BookOpen, skills: Wrench, education: GraduationCap, stats: BarChart3, achievements: Trophy, leadership: Users, books: Feather, resume: FileText, tailor: Wand2, messages: Inbox, stats: LineChart, account: Settings }
const TABS = ['stats', 'messages', ...Object.keys(SCHEMA), 'blog', 'resume', 'tailor', 'account']
const tabLabel = (k) => SCHEMA[k]?.label || { blog: 'Blog', resume: 'Resume', tailor: 'Tailor resume', messages: 'Messages', stats: 'Stats', account: 'Account' }[k]

export default function AdminPage() {
  const [token, setToken] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    document.title = 'Admin · Portfolio'
    const t = localStorage.getItem(TOKEN_KEY)
    if (!t) return setChecking(false)
    api('/api/auth/me', { token: t })
      .then(() => setToken(t))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setChecking(false))
  }, [])

  const logout = () => { localStorage.removeItem(TOKEN_KEY); setToken(null) }

  if (checking) return <Screen><Loader2 className="animate-spin text-indigo-600" /></Screen>
  if (!token) return <Login onLogin={(t) => { localStorage.setItem(TOKEN_KEY, t); setToken(t) }} />
  return <Dashboard token={token} onLogout={logout} />
}

function Screen({ children }) {
  return <div className="min-h-screen bg-[#FAFAF8] text-slate-900 grid place-items-center px-4">{children}</div>
}

/* ------------------------------------------------------------------ login */
function Login({ onLogin }) {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    try {
      if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL is not set on Vercel yet.')
      const { token } = await api('/api/auth/login', { method: 'POST', body: { username: u, password: p } })
      onLogin(token)
    } catch (e) {
      setErr(e.message === 'Failed to fetch' ? 'Cannot reach the API. It may be waking up — try again in 30 seconds.' : e.message)
    } finally { setBusy(false) }
  }
  return (
    <Screen>
      <div aria-hidden className="fixed inset-0 grid-bg opacity-50" />
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-sm p-7 rounded-3xl glass">
        <div className="w-12 h-12 rounded-2xl grid place-items-center bg-gradient-to-br from-indigo-600 to-teal-600 text-white shadow-lg shadow-indigo-500/30 mb-5"><Lock size={22} /></div>
        <h1 className="text-2xl font-black">Portfolio admin</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">Sign in to edit your site.</p>
        <Label>Username</Label>
        <input autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} className={inputCls} required />
        <div className="h-4" />
        <Label>Password</Label>
        <input type="password" autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} className={inputCls} required />
        {err && <p className="mt-4 text-sm text-red-600 flex gap-2"><AlertTriangle size={16} className="shrink-0 mt-0.5" />{err}</p>}
        <button disabled={busy} className="mt-6 w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-teal-600 disabled:opacity-60 inline-flex justify-center items-center gap-2">
          {busy && <Loader2 size={16} className="animate-spin" />} Sign in
        </button>
        <a href="/" className="block text-center text-xs text-slate-400 hover:text-slate-900 mt-5">← Back to portfolio</a>
      </motion.form>
    </Screen>
  )
}

/* -------------------------------------------------------------- dashboard */
function Dashboard({ token, onLogout }) {
  const [data, setData] = useState(null)
  const [drafts, setDrafts] = useState({})
  const [tab, setTab] = useState('profile')
  const [toast, setToast] = useState(null)
  const [saving, setSaving] = useState(false)
  const [loadErr, setLoadErr] = useState('')

  const notify = useCallback((msg, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 2800) }, [])

  const load = useCallback(async () => {
    try {
      const d = await api('/api/portfolio')
      setData(d); setDrafts({}); setLoadErr('')
    } catch (e) { setLoadErr(e.message) }
  }, [])
  useEffect(() => { load() }, [load])

  const dirty = Object.keys(drafts)
  useEffect(() => {
    const warn = (e) => { if (dirty.length) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty.length])

  const authFail = (e) => { if (e.status === 401) { notify('Session expired, please sign in again', false); setTimeout(onLogout, 1200); return true } }

  const value = (k) => (k in drafts ? drafts[k] : data?.[k])
  const setValue = (k, v) => setDrafts((d) => ({ ...d, [k]: v }))

  const save = async (k = tab) => {
    if (!(k in drafts)) return
    setSaving(true)
    try {
      const v = clean(drafts[k])
      await api(`/api/content/${k}`, { method: 'PUT', token, body: { value: v } })
      setData((d) => ({ ...d, [k]: v }))
      setDrafts(({ [k]: _, ...rest }) => rest)
      notify(`${tabLabel(k)} saved — live on your site`)
    } catch (e) { if (!authFail(e)) notify(e.message, false) } finally { setSaving(false) }
  }

  const discard = () => setDrafts(({ [tab]: _, ...rest }) => rest)

  if (loadErr) return <Screen><div className="text-center"><p className="text-red-600 mb-4">Could not load data: {loadErr}</p><button onClick={load} className="px-4 py-2 rounded-lg bg-slate-200">Retry</button></div></Screen>
  if (!data) return <Screen><Loader2 className="animate-spin text-indigo-600" /></Screen>

  const section = SCHEMA[tab]

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-slate-900">
      {/* top bar */}
      <header className="sticky top-0 z-40 bg-[#FAFAF8]/85 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-3">
          <span className="font-black text-gradient">Admin</span>
          <span className="hidden sm:inline text-xs text-slate-400">Changes go live as soon as you save</span>
          <div className="ml-auto flex items-center gap-2">
            <a href="/" target="_blank" className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-600"><ExternalLink size={14} /> <span className="hidden sm:inline">View site</span></a>
            <button onClick={onLogout} className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-600"><LogOut size={14} /> <span className="hidden sm:inline">Log out</span></button>
          </div>
        </div>
        {/* tabs (scrollable on mobile) */}
        <nav className="lg:hidden overflow-x-auto no-scrollbar border-t border-slate-200">
          <div className="flex gap-1 px-3 py-2 w-max">
            {TABS.map((k) => <TabButton key={k} k={k} active={tab === k} dirty={k in drafts} onClick={() => setTab(k)} />)}
          </div>
        </nav>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 lg:grid lg:grid-cols-[220px_1fr] lg:gap-8">
        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-1">
            {TABS.map((k) => <TabButton key={k} k={k} wide active={tab === k} dirty={k in drafts} onClick={() => setTab(k)} />)}
          </div>
        </aside>

        <main className="min-w-0 pb-28">
          <div className="flex items-center justify-between gap-3 mb-5">
            <h1 className="text-2xl font-black">{tabLabel(tab)}</h1>
            {section?.kind === 'list' && (
              <span className="text-xs text-slate-400">{(value(tab) || []).length} items</span>
            )}
          </div>

          {section?.kind === 'object' && (
            <ObjectEditor fields={section.fields} value={value(tab) || {}} onChange={(v) => setValue(tab, v)} token={token} />
          )}
          {section?.kind === 'list' && (
            <ListEditor key={tab} section={section} value={value(tab) || []} onChange={(v) => setValue(tab, v)} token={token} />
          )}
          {tab === 'blog' && <BlogEditor token={token} notify={notify} onAuthFail={authFail} />}
          {tab === 'resume' &&<ResumeEditor data={{ ...data, ...drafts }} token={token} notify={notify} onAuthFail={authFail} onChanged={(r) => setData((d) => ({ ...d, resume: r }))} />}
          {tab === 'stats' && <Stats token={token} notify={notify} onAuthFail={authFail} />}
          {tab === 'messages' && <Messages token={token} notify={notify} onAuthFail={authFail} />}
          {tab === 'tailor' && <TailorResume data={{ ...data, ...drafts }} token={token} notify={notify} onAuthFail={authFail} />}
          {tab === 'account' && <Account token={token} notify={notify} onReset={load} onLogout={onLogout} />}
        </main>
      </div>

      {/* save bar */}
      <AnimatePresence>
        {SCHEMA[tab] && tab in drafts && (
          <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} className="fixed bottom-0 inset-x-0 z-50 p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            <div className="max-w-3xl mx-auto flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <span className="text-sm text-slate-600 flex-1">Unsaved changes in <b className="text-slate-900">{tabLabel(tab)}</b></span>
              <button onClick={discard} className="text-sm px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-100">Discard</button>
              <button onClick={() => save()} disabled={saving} className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg text-white bg-gradient-to-r from-indigo-600 to-teal-600 disabled:opacity-60">
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`fixed top-16 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl text-sm shadow-xl inline-flex items-center gap-2 ${toast.ok ? 'bg-emerald-500 text-slate-900' : 'bg-red-500 text-slate-900'}`}>
            {toast.ok ? <Check size={16} /> : <AlertTriangle size={16} />} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function TabButton({ k, active, dirty, onClick, wide }) {
  const Icon = ICONS[k] || FileText
  return (
    <button
      onClick={onClick}
      className={`relative inline-flex items-center gap-2 rounded-xl text-sm transition whitespace-nowrap ${wide ? 'w-full px-3 py-2.5' : 'px-3 py-1.5'} ${active ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
    >
      <Icon size={16} className={active ? 'text-indigo-600' : ''} />
      {tabLabel(k)}
      {dirty && <span className="w-2 h-2 rounded-full bg-amber-400 ml-auto" title="Unsaved" />}
    </button>
  )
}

/* ---------------------------------------------------------------- editors */
function Field({ f, value, onChange, token, autoColor }) {
  const t = f.type || 'text'
  let input
  if (t === 'text') input = <TextField value={value} onChange={onChange} />
  else if (t === 'textarea') input = <TextField multiline rows={f.rows} value={value} onChange={onChange} />
  else if (t === 'lines') input = <LinesField value={value} onChange={onChange} />
  else if (t === 'tags') input = <TagsField value={value} onChange={onChange} />
  else if (t === 'bool') return <div className={f.half ? '' : 'sm:col-span-2'}><BoolField value={!!value} onChange={onChange} label={f.label} /></div>
  else if (t === 'select') input = <SelectField value={value} onChange={onChange} options={f.options} />
  else if (t === 'color') input = <ColorField value={value} onChange={onChange} autoColor={autoColor} />
  else if (t === 'image') input = <ImageField value={value} onChange={onChange} token={token} round={f.round} />
  else if (t === 'images') input = <ImagesField value={value} onChange={onChange} token={token} />
  return (
    <div className={f.half ? '' : 'sm:col-span-2'}>
      <Label hint={f.hint}>{f.label}</Label>
      {input}
    </div>
  )
}

function ObjectEditor({ fields, value, onChange, token, autoColor }) {
  return (
    <div className="grid sm:grid-cols-2 gap-x-4 gap-y-5">
      {fields.map((f) => (
        <Field key={f.key} f={f} token={token} autoColor={autoColor} value={value[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
      ))}
    </div>
  )
}

function ListEditor({ section, value, onChange, token }) {
  const [open, setOpen] = useState(null)
  const refs = useRef({})
  const update = (i, v) => onChange(value.map((x, j) => (j === i ? v : x)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= value.length) return
    const next = [...value];[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
    setOpen((o) => (o === i ? j : o === j ? i : o))
  }
  const add = () => {
    onChange([...value, structuredClone(section.blank)])
    setOpen(value.length)
    setTimeout(() => refs.current[value.length]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }
  const remove = (i) => {
    if (!confirm(`Delete "${section.title(value[i]) || 'this item'}"?`)) return
    onChange(value.filter((_, j) => j !== i))
    setOpen(null)
  }
  const duplicate = (i) => {
    const next = [...value]
    next.splice(i + 1, 0, structuredClone(value[i]))
    onChange(next)
    setOpen(i + 1)
  }

  return (
    <div className="space-y-3">
      {value.map((item, i) => {
        const c = colorFor(item, i)
        const isOpen = open === i
        const thumb = item.images?.[0] || item.photo
        return (
          <div key={i} ref={(el) => (refs.current[i] = el)} className={`rounded-2xl border transition ${isOpen ? 'border-slate-200 bg-white' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center gap-3 p-3 sm:p-4">
              <button onClick={() => setOpen(isOpen ? null : i)} className="flex-1 min-w-0 flex items-center gap-3 text-left">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={fileUrl(thumb)} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                ) : (
                  <span className="w-10 h-10 rounded-lg shrink-0 grid place-items-center text-sm font-black" style={{ background: `${c}22`, color: c }}>{i + 1}</span>
                )}
                <span className="min-w-0">
                  <span className="block font-semibold text-sm truncate">{section.title(item) || 'Untitled'}</span>
                  {section.subtitle && <span className="block text-xs text-slate-400 truncate">{section.subtitle(item)}</span>}
                </span>
              </button>
              <div className="flex items-center gap-0.5 text-slate-500">
                <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={i === 0}><ChevronUp size={16} /></IconBtn>
                <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={i === value.length - 1}><ChevronDown size={16} /></IconBtn>
                <IconBtn label="Duplicate" onClick={() => duplicate(i)} className="hidden sm:inline-flex"><Copy size={15} /></IconBtn>
                <IconBtn label="Delete" onClick={() => remove(i)} danger><Trash2 size={15} /></IconBtn>
              </div>
            </div>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="px-3 sm:px-4 pb-5 pt-1 border-t border-slate-200">
                    <div className="pt-4"><ObjectEditor fields={section.fields} value={item} onChange={(v) => update(i, v)} token={token} autoColor={colorFor({}, i)} /></div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
      <button onClick={add} className="w-full py-4 rounded-2xl border border-dashed border-slate-200 hover:border-indigo-400 text-slate-500 hover:text-indigo-700 inline-flex items-center justify-center gap-2 text-sm transition">
        <Plus size={16} /> Add {section.label.toLowerCase().replace(/s$/, '')}
      </button>
      <p className="text-xs text-slate-400 text-center">Order here is the order on the site. Colours left on Auto are assigned automatically.</p>
    </div>
  )
}

function IconBtn({ children, label, onClick, disabled, danger, className = '' }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className={`inline-flex p-2 rounded-lg disabled:opacity-25 ${danger ? 'hover:bg-red-50 hover:text-red-600' : 'hover:bg-slate-100 hover:text-slate-900'} ${className}`}>
      {children}
    </button>
  )
}

/* ---------------------------------------------------------------- account */
function Account({ token, notify, onReset, onLogout }) {
  const [busy, setBusy] = useState(false)
  const reset = async () => {
    if (!confirm('Reset ALL sections to the starter content? Your edits will be lost.')) return
    if (prompt('Type RESET to confirm') !== 'RESET') return
    setBusy(true)
    try { await api('/api/content/all/reset', { method: 'POST', token }); await onReset(); notify('Content reset') } catch (e) { notify(e.message, false) } finally { setBusy(false) }
  }
  return (
    <div className="space-y-4 max-w-2xl">
      <div className="p-5 rounded-2xl border border-slate-200 bg-white text-sm text-slate-600 space-y-2">
        <p><b className="text-slate-900">API:</b> <span className="font-mono text-xs break-all">{API_URL || 'not set'}</span></p>
        <p>The username and password are set in Render → Environment (<code>ADMIN_USERNAME</code>, <code>ADMIN_PASSWORD</code>). Change them there and redeploy.</p>
        <button onClick={onLogout} className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300"><LogOut size={15} /> Log out</button>
      </div>
      <div className="p-5 rounded-2xl border border-red-500/25 bg-red-500/[0.04]">
        <h3 className="font-semibold text-red-600 mb-1">Danger zone</h3>
        <p className="text-sm text-slate-500 mb-4">Replace every section with the starter content that shipped with the site.</p>
        <button onClick={reset} disabled={busy} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/80 hover:bg-red-500 text-slate-900 text-sm disabled:opacity-60">
          {busy && <Loader2 size={15} className="animate-spin" />} Reset all content
        </button>
      </div>
    </div>
  )
}
