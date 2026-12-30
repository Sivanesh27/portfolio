// ATS keyword extraction + scoring. Pure JS (no Node APIs) so both the backend
// and the admin page (live re-scoring while editing) can import it.

const str = (v) => (v == null ? '' : String(v))
const list = (a) => (Array.isArray(a) ? a.filter(Boolean) : [])

// Terms recruiters' ATS filters commonly look for. Multi-word first.
const DICT = `
machine learning|deep learning|artificial intelligence|computer vision|natural language processing|nlp|large language models|llm|llms|generative ai|gen ai|reinforcement learning|transfer learning|self-supervised learning|foundation models|time series|time-series analysis|signal processing|digital signal processing|biomedical signal processing|image processing|medical imaging|data science|data analysis|data analytics|data visualization|data pipelines|feature engineering|statistical analysis|statistics|predictive modeling|anomaly detection|classification|regression|clustering|segmentation|object detection|explainable ai|model deployment|mlops|model optimization|edge ai|embedded systems|edge computing|iot|internet of things|wearables|wearable devices|sensors|sensor fusion|biosensors|firmware|microcontrollers|arduino|raspberry pi|esp32|stm32|pcb design|circuit design|biomedical engineering|medical devices|clinical research|clinical trials|healthcare|digital health|telemedicine|ecg|eeg|emg|ppg|spo2|hrv|bci|brain-computer interface|neuroscience|bioinformatics|genomics|fda|iso 13485|iec 62304|hipaa|gdpr|regulatory|quality assurance|verification and validation|python|r|matlab|c|c++|c#|java|javascript|typescript|sql|nosql|bash|go|rust|julia|html|css|react|next.js|node.js|express|django|flask|fastapi|rest api|rest apis|graphql|microservices|pytorch|tensorflow|keras|scikit-learn|sklearn|xgboost|lightgbm|opencv|pandas|numpy|scipy|matplotlib|seaborn|plotly|hugging face|transformers|langchain|llamaindex|rag|retrieval-augmented generation|vector database|prompt engineering|fine-tuning|onnx|tensorrt|tflite|cuda|gpu|mongodb|postgresql|mysql|sqlite|redis|firebase|supabase|aws|azure|gcp|google cloud|docker|kubernetes|ci/cd|git|github|gitlab|linux|jupyter|tableau|power bi|excel|spark|hadoop|airflow|kafka|agile|scrum|jira|research|publications|technical writing|documentation|problem solving|communication|teamwork|collaboration|leadership|mentoring|stakeholder management|project management|cross-functional|presentation skills|unit testing|testing|debugging|algorithms|data structures|system design|cloud computing|api integration|ui/ux|figma|product development|prototyping|3d printing|cad|solidworks|labview|simulink
`.trim().split('|').map((s) => s.trim()).filter(Boolean)

const ALIASES = {
  'nlp': ['natural language processing'], 'natural language processing': ['nlp'],
  'llm': ['large language models', 'llms'], 'llms': ['llm', 'large language models'], 'large language models': ['llm', 'llms'],
  'ai': ['artificial intelligence'], 'artificial intelligence': ['ai'], 'ml': ['machine learning'], 'machine learning': ['ml'], 'deep learning': ['dl'], 'computer vision': ['cv'],
  'scikit-learn': ['sklearn'], 'sklearn': ['scikit-learn'], 'gcp': ['google cloud'], 'google cloud': ['gcp'],
  'iot': ['internet of things'], 'internet of things': ['iot'], 'rest api': ['rest apis', 'restful'], 'rest apis': ['rest api', 'restful'],
  'node.js': ['nodejs', 'node'], 'next.js': ['nextjs'], 'wearables': ['wearable'], 'wearable devices': ['wearables', 'wearable'],
  'gen ai': ['generative ai'], 'generative ai': ['gen ai', 'genai'], 'rag': ['retrieval-augmented generation'],
  'retrieval-augmented generation': ['rag'], 'bci': ['brain-computer interface'], 'brain-computer interface': ['bci'],
  'time series': ['time-series'], 'ci/cd': ['cicd', 'continuous integration'],
}

export const GENERIC = new Set(['research', 'publications', 'documentation', 'technical writing', 'testing', 'debugging', 'healthcare', 'regulatory', 'statistics', 'classification', 'regression', 'clustering', 'segmentation', 'sensors', 'algorithms', 'data structures'])
export const SOFT = new Set(['communication', 'teamwork', 'collaboration', 'leadership', 'mentoring', 'problem solving', 'cross-functional', 'presentation skills', 'stakeholder management', 'project management'])

export const norm = (t) =>
  ' ' + str(t).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9+#./\s-]/g, ' ').replace(/\s+/g, ' ') + ' '

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const termRe = (t) => new RegExp(`(^|[^a-z0-9+#])${esc(t)}(s|es)?(?=$|[^a-z0-9+#])`, 'i')

/** Does `text` (already normalised or raw) contain keyword `k` or an alias? */
export function hasTerm(text, k) {
  const n = text.startsWith(' ') ? text : norm(text)
  const key = k.toLowerCase().trim()
  return [key, ...(ALIASES[key] || [])].some((t) => termRe(t).test(n))
}

/** Deterministic keyword list from a job description, most important first. */
export function extractKeywords(jd, max = 40) {
  const n = norm(jd)
  const lines = str(jd).split(/\n+/)
  const reqText = norm(lines.filter((l) => /require|must|qualif|essential|minimum|you have|you will|responsib/i.test(l)).join(' '))
  const found = []
  for (const t of DICT) {
    if (t.length <= 1) continue // single letters like "r"/"c" are too noisy
    const re = new RegExp(termRe(t).source, 'gi')
    const count = (n.match(re) || []).length
    if (!count) continue
    if (found.some((f) => f.term.includes(t) && f.term !== t && !ALIASES[f.term]?.includes(t))) continue
    found.push({ term: t, weight: count + (termRe(t).test(reqText) ? 2 : 0) + (SOFT.has(t) ? -1 : 0) })
  }
  // Acronyms / capitalised tech words the dictionary doesn't know (e.g. "HL7", "FHIR", "Verilog")
  const extra = str(jd).match(/\b([A-Z][A-Za-z0-9+#.]{1,}[A-Z0-9][A-Za-z0-9+#]*|[A-Z]{2,6}[0-9]*)\b/g) || []
  const counts = {}
  for (const w of extra) {
    const k = w.toLowerCase()
    if (/^(the|and|for|our|you|we|with|job|role|team|about|us|inc|ltd|llc|pvt|etc|ie|eg|usa|india|ii|iii)$/.test(k)) continue
    counts[k] = (counts[k] || 0) + 1
  }
  for (const [k, c] of Object.entries(counts)) {
    if (c < 2 && k.length < 3) continue
    if (found.some((f) => f.term === k || hasTerm(f.term, k))) continue
    found.push({ term: k, weight: c + (termRe(k).test(reqText) ? 1 : 0) - 0.5 })
  }
  return found.sort((a, b) => b.weight - a.weight).slice(0, max)
}

/** Plain text of a structured resume (same content ResumeDocument renders). */
export function resumeText(d = {}) {
  const p = d.profile || {}
  const parts = [p.name, p.title, p.about, p.location, p.email, p.linkedin, p.github, p.website, p.languages]
  for (const e of list(d.education)) parts.push(e.institution, e.degree, e.location, e.period, e.score, ...list(e.details))
  for (const e of list(d.experience)) parts.push(e.company, e.role, e.location, e.period, ...list(e.points))
  for (const x of list(d.projects)) parts.push(x.name, x.subtitle, x.badge, x.description, ...list(x.highlights))
  for (const g of list(d.skills)) parts.push(g.title, ...list(g.items))
  for (const x of list(d.publications)) parts.push(x.title, x.venue)
  for (const a of list(d.achievements)) parts.push(a.title, a.detail)
  for (const l of list(d.leadership)) parts.push(l.role, l.org)
  return parts.filter(Boolean).join('\n')
}

/**
 * Score 0-100, roughly how keyword-matching ATS tools (Jobscan-style) grade:
 * 80% weighted keyword coverage, 20% structure/contact/title checks.
 */
export function scoreResume(text, keywords = [], { jobTitle = '' } = {}) {
  const n = norm(text)
  const kws = keywords.map((k) => (typeof k === 'string' ? { term: k, weight: 1 } : k)).filter((k) => k.term)
  let total = 0, got = 0
  const matched = [], missing = []
  for (const k of kws) {
    const w = Math.max(0.5, k.weight || 1)
    total += w
    if (hasTerm(n, k.term)) { got += w; matched.push(k.term) } else missing.push(k.term)
  }
  const coverage = total ? got / total : 1
  const checks = {
    summary: /summary|profile/i.test(text) || text.length > 0,
    experience: /\n/.test(text),
    email: /@[a-z0-9-]+\.[a-z]/i.test(text),
    link: /linkedin|github/i.test(text),
    title: jobTitle ? jobTitle.toLowerCase().split(/\s+/).filter((w) => w.length > 3).some((w) => n.includes(` ${w}`)) : true,
    length: text.split(/\s+/).length >= 250,
  }
  const structure = Object.values(checks).filter(Boolean).length / Object.keys(checks).length
  const score = Math.round(coverage * 80 + structure * 20)
  return { score: Math.min(100, score), coverage: Math.round(coverage * 100), matched, missing, checks }
}
