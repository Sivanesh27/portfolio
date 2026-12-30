// Tailors the resume to a job description. Nothing here touches the database:
// the job description, the tailored resume and the scores live only in this
// request and in the admin's browser.

import { providers } from './chat.js'
import { extractKeywords, scoreResume, resumeText, hasTerm, norm, GENERIC, SOFT } from './ats.js'

const list = (a) => (Array.isArray(a) ? a.filter(Boolean) : [])
const str = (v) => (v == null ? '' : String(v)).trim()

// ------------------------------------------------------------ human tone
// Words that make a resume read as machine-written, mapped to plain ones.
const TONE = [
  [/\bspearhead(ed|ing|s)?\b/gi, (m, s) => ({ ed: 'led', ing: 'leading', s: 'leads' }[s?.toLowerCase()] || 'lead')],
  [/\bleverag(ed|ing|es|e)\b/gi, (m, s) => ({ ed: 'used', ing: 'using', es: 'uses', e: 'use' }[s.toLowerCase()])],
  [/\butiliz(ed|ing|es|e)\b/gi, (m, s) => ({ ed: 'used', ing: 'using', es: 'uses', e: 'use' }[s.toLowerCase()])],
  [/\bdelv(ed|ing|es|e)\b/gi, (m, s) => ({ ed: 'explored', ing: 'exploring', es: 'explores', e: 'explore' }[s.toLowerCase()])],
  [/\bharness(ed|ing)?\b/gi, (m, s) => ({ ed: 'used', ing: 'using' }[s?.toLowerCase()] || 'use')],
  [/\b(cutting[- ]edge|state[- ]of[- ]the[- ]art|groundbreaking|game[- ]changing|revolutionary)\s+/gi, 'modern '],
  [/\bseamless(ly)?\s*/gi, ''],
  [/\b(highly )?passionate( about)?\s*/gi, ''],
  [/\bmeticulous(ly)?\s*/gi, 'careful$1 '],
  [/\bsynerg(y|ies|istic)\b/gi, 'collaboration'],
  [/\bin today'?s (fast[- ]paced|ever[- ]evolving|dynamic) [a-z ]+?,\s*/gi, ''],
  [/\bplethora of\b/gi, 'many'],
  [/\bfostered\b/gi, 'built'],
  [/\bempower(ed|ing)?\b/gi, 'helped'],
  [/\s+[—–]\s+/g, ', '], // em/en dash used as a pause
  [/—/g, '-'],
  [/\s{2,}/g, ' '],
]
export function humanize(s) {
  let out = str(s)
  for (const [re, rep] of TONE) out = out.replace(re, rep)
  out = out.replace(/\s+([,.;:])/g, '$1').replace(/,\s*,/g, ',').trim()
  return out.charAt(0).toUpperCase() + out.slice(1)
}

// ------------------------------------------------------------ LLM call
async function completeJSON(system, user) {
  for (const p of providers()) {
    for (const model of p.models.split(',').map((m) => m.trim()).filter(Boolean)) {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 90000)
      try {
        const res = await fetch(p.url, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${p.key}` },
          body: JSON.stringify({
            model, temperature: 0.35, max_tokens: 6000,
            messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
            ...(p.name === 'groq' ? { response_format: { type: 'json_object' } } : {}),
            ...(p.extra || {}),
          }),
        })
        if (!res.ok) throw new Error(`${p.name}/${model} ${res.status} ${(await res.text().catch(() => '')).slice(0, 200)}`)
        const j = await res.json()
        const text = str(j?.choices?.[0]?.message?.content)
        const start = text.indexOf('{'), end = text.lastIndexOf('}')
        if (start < 0 || end <= start) throw new Error(`${p.name}/${model} no JSON`)
        return { json: JSON.parse(text.slice(start, end + 1)), source: `${p.name}:${model}` }
      } catch (e) {
        console.warn('tailor model failed:', e.message)
      } finally {
        clearTimeout(timer)
      }
    }
  }
  return null
}

// ------------------------------------------------------------ facts
function factsFor(d) {
  const p = d.profile || {}
  return JSON.stringify({
    profile: { name: p.name, title: p.title, roles: p.roles, about: p.about, currentRole: p.currentRole },
    experience: list(d.experience).map((e, i) => ({ i, company: e.company, role: e.role, period: e.period, points: list(e.points) })),
    projects: list(d.projects).map((x, i) => ({
      i, name: x.name, subtitle: x.subtitle, category: x.category, description: x.description,
      details: str(x.details).slice(0, 900), highlights: list(x.highlights), tech: list(x.tech), metric: [x.metric, x.metricLabel].filter(Boolean).join(' '),
    })),
    skills: list(d.skills).map((g) => ({ title: g.title, items: list(g.items) })),
    publications: list(d.publications).map((x) => x.title),
    education: list(d.education).map((e) => `${e.degree}, ${e.institution}`),
  })
}

const SYSTEM = `You are an experienced technical recruiter and resume writer. You rewrite a candidate's resume so it passes Applicant Tracking System keyword screening for one specific job AND reads like a real person wrote it.

HARD RULES (breaking any of them makes the resume unusable):
1. Truth only. Use ONLY facts in CANDIDATE_FACTS. Never invent employers, titles, dates, degrees, numbers, tools, certifications, users or results. You may reword, reorder, merge, shorten and choose emphasis.
2. Use the job description's exact wording for skills and tools the candidate genuinely has (e.g. if the JD says "deep learning" and the facts show CNN/LSTM work, say "deep learning"). If the facts show a JD requirement only indirectly, phrase it honestly.
3. Keywords the candidate does NOT have go in "unsupported" and nowhere else.
4. Sound human: plain, specific, active past-tense verbs (built, designed, trained, cut, tested, wrote, led). Vary sentence openings. Keep every real number. No buzzwords: never use spearheaded, leveraged, utilized, delve, harness, seamless, cutting-edge, state-of-the-art, passionate, synergy, robust solutions, "in today's", "fast-paced", "results-driven", "dynamic". No em dashes. No first person.
5. Bullets: one line or two at most (about 15-28 words), start with a verb, show what was done and the result.
6. Summary: 2-3 sentences, about 45-65 words, mentions the target role naturally and the 4-6 most important matching skills. No clichés.

Return ONLY a JSON object with exactly this shape:
{
  "jobTitle": "title from the JD",
  "company": "company name from the JD or empty string",
  "keywords": { "required": ["..."], "preferred": ["..."] },
  "summary": "...",
  "experience": [ { "i": <index from facts>, "points": ["...", "..."] } ],
  "projects": [ { "i": <index from facts>, "description": "one sentence", "highlights": ["...", "..."] } ],
  "skills": [ { "title": "group name", "items": ["..."] } ],
  "unsupported": ["JD keywords the candidate does not have"]
}
- "keywords": the 15-30 hard skills, tools, domains and qualifications an ATS would scan for, using the JD's spelling. Required first.
- "experience": every experience entry from the facts, 2-4 points each, most JD-relevant points first.
- "projects": the 4-6 most relevant projects, most relevant first, 2-3 highlights each.
- "skills": 3-6 groups; put JD-matching skills first in each group; only skills present in the facts.`

// ------------------------------------------------------------ helpers
function casingFrom(source, term) {
  const m = source.match(new RegExp(`(^|[^A-Za-z0-9+#])(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^A-Za-z0-9+#])`, 'i'))
  if (m && /[A-Z]/.test(m[2])) return m[2]
  if (term.length <= 4) return term.toUpperCase()
  return term.replace(/\b[a-z]/g, (c) => c.toUpperCase())
}

function rankByKeywords(items, textOf, kws) {
  return items
    .map((x, idx) => {
      const n = norm(textOf(x))
      const s = kws.reduce((acc, k) => acc + (hasTerm(n, k.term) ? k.weight || 1 : 0), 0)
      return { x, idx, s }
    })
    .sort((a, b) => b.s - a.s || a.idx - b.idx)
}

function fallbackTailor(d, kws) {
  const projects = rankByKeywords(list(d.projects), (x) => JSON.stringify(x), kws).slice(0, 6).map((r) => r.x)
  const experience = list(d.experience).map((e) => ({
    ...e, points: rankByKeywords(list(e.points), (t) => t, kws).map((r) => r.x),
  }))
  const skills = list(d.skills).map((g) => ({ ...g, items: rankByKeywords(list(g.items), (t) => t, kws).map((r) => r.x) }))
  return { projects, experience, skills, summary: str(d.profile?.about) }
}

// ------------------------------------------------------------ main
export async function tailorResume(data, jdRaw) {
  const jd = str(jdRaw).slice(0, 20000)
  const d = data || {}
  const p = d.profile || {}
  const original = { ...d, projects: list(d.projects) }

  const ai = await completeJSON(SYSTEM, `JOB_DESCRIPTION:\n${jd}\n\nCANDIDATE_FACTS:\n${factsFor(d)}`)
  const j = ai?.json || {}

  // Keywords: model's list (if any) merged with the deterministic one.
  const det = extractKeywords(jd)
  const kwMap = new Map()
  list(j.keywords?.required).forEach((t) => kwMap.set(str(t).toLowerCase(), { term: str(t).toLowerCase(), weight: 3 }))
  list(j.keywords?.preferred).forEach((t) => { const k = str(t).toLowerCase(); if (!kwMap.has(k)) kwMap.set(k, { term: k, weight: 1.5 }) })
  det.forEach((k) => { if (![...kwMap.keys()].some((m) => m === k.term || hasTerm(m, k.term))) kwMap.set(k.term, { term: k.term, weight: Math.min(3, k.weight) }) })
  const keywords = [...kwMap.values()].filter((k) => k.term && k.term.length < 60).slice(0, 40)

  const fb = fallbackTailor(d, keywords)
  const exp = list(d.experience)
  const prj = list(d.projects)

  const experience = exp.map((e, i) => {
    const t = list(j.experience).find((x) => Number(x?.i) === i)
    const pts = list(t?.points).map(humanize).filter((s) => s.length > 8)
    return { ...e, points: pts.length ? pts : fb.experience[i].points }
  })

  let projects = list(j.projects)
    .filter((x) => Number.isInteger(Number(x?.i)) && prj[Number(x.i)])
    .filter((x, k, arr) => arr.findIndex((y) => Number(y.i) === Number(x.i)) === k)
    .slice(0, 6)
    .map((x) => {
      const src = prj[Number(x.i)]
      const hl = list(x.highlights).map(humanize).filter((s) => s.length > 5)
      return { ...src, description: humanize(x.description) || src.description, highlights: hl.length ? hl : list(src.highlights) }
    })
  if (projects.length < 3) projects = fb.projects

  const known = norm(JSON.stringify(d.skills) + JSON.stringify(prj.map((x) => x.tech)))
  let skills = list(j.skills)
    .map((g) => ({ title: str(g?.title), items: list(g?.items).map(str).filter((s) => s && hasTerm(known + norm(JSON.stringify(d)), s)) }))
    .filter((g) => g.title && g.items.length)
  if (skills.length < 2) skills = fb.skills

  const summary = humanize(j.summary) || fb.summary

  const tailored = {
    ...d,
    profile: { ...p, about: summary },
    experience, projects, skills,
    achievements: list(d.achievements).slice(0, 5),
  }

  // Honest boost: JD keywords the candidate really has (they appear somewhere in the
  // portfolio) but that the tailored text doesn't mention yet go into the skills.
  const sourceRaw = JSON.stringify(d)
  const sourceN = norm(sourceRaw)
  const unsupportedAI = new Set(list(j.unsupported).map((t) => str(t).toLowerCase()))
  const add = []
  const cur = norm(resumeText(tailored))
  for (const k of keywords) {
    if (hasTerm(cur, k.term) || GENERIC.has(k.term) || SOFT.has(k.term)) continue
    if (hasTerm(sourceN, k.term) && !unsupportedAI.has(k.term)) add.push(casingFrom(sourceRaw, k.term))
  }
  if (add.length) {
    const idx = tailored.skills.findIndex((g) => /core|competenc|relevant/i.test(g.title))
    if (idx >= 0) tailored.skills[idx] = { ...tailored.skills[idx], items: [...tailored.skills[idx].items, ...add] }
    else tailored.skills = [{ title: 'Core Competencies', items: add }, ...tailored.skills]
  }

  const jobTitle = str(j.jobTitle) || (jd.split('\n').map(str).find((l) => l && l.length < 80) || '')
  const before = scoreResume(resumeText(original), keywords, { jobTitle })
  const after = scoreResume(resumeText(tailored), keywords, { jobTitle })
  const unsupported = after.missing.filter((t) => !hasTerm(sourceN, t))

  return {
    data: tailored,
    keywords,
    jobTitle,
    company: str(j.company),
    before: before.score,
    after,
    unsupported,
    source: ai?.source || 'built-in',
  }
}
