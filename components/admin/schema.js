// Describes every editable section. The admin UI is generated from this, so
// adding a field here is all it takes to make it editable.

export const SCHEMA = {
  profile: {
    label: 'Profile',
    kind: 'object',
    fields: [
      { key: 'photo', label: 'Profile photo', type: 'image', round: true },
      { key: 'name', label: 'Full name' },
      { key: 'shortName', label: 'Short name (big hero text)' },
      { key: 'title', label: 'Headline title' },
      { key: 'currentRole', label: 'Current role badge', hint: 'Shown with a green "live" dot' },
      { key: 'roles', label: 'Typing roles', type: 'tags', hint: 'Cycle in the hero' },
      { key: 'tagline', label: 'Tagline', type: 'textarea', rows: 2 },
      { key: 'about', label: 'About / summary', type: 'textarea', rows: 6, hint: 'Also the resume summary' },
      { key: 'availability', label: 'Availability line' },
      { key: 'location', label: 'Location' },
      { key: 'email', label: 'Email' },
      { key: 'linkedin', label: 'LinkedIn URL' },
      { key: 'github', label: 'GitHub URL' },
      { key: 'website', label: 'Portfolio URL (for resume)' },
      { key: 'languages', label: 'Languages' },
    ],
  },
  projects: {
    label: 'Projects',
    kind: 'list',
    title: (x) => x.name,
    subtitle: (x) => [x.category, x.badge].filter(Boolean).join(' · '),
    blank: { name: 'New project', subtitle: '', category: '', badge: '', description: '', details: '', highlights: [], tech: [], metric: '', metricLabel: '', github: '', demo: '', paper: '', images: [], featured: false, color: '', slug: '', problem: '', approach: '', results: '', learnings: '', video: '' },
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'subtitle', label: 'One-line subtitle' },
      { key: 'category', label: 'Category', hint: 'Becomes a filter chip, e.g. Healthcare AI', half: true },
      { key: 'badge', label: 'Badge (award / venue)', half: true },
      { key: 'description', label: 'Short description (card)', type: 'textarea', rows: 2 },
      { key: 'details', label: 'Full details (popup)', type: 'textarea', rows: 5, hint: 'New line = new paragraph' },
      { key: 'highlights', label: 'Highlights', type: 'lines', hint: 'One per line' },
      { key: 'tech', label: 'Tech stack', type: 'tags' },
      { key: 'metric', label: 'Big metric', hint: 'e.g. 94%', half: true },
      { key: 'metricLabel', label: 'Metric label', hint: 'e.g. Accuracy', half: true },
      { key: 'github', label: 'GitHub URL', half: true },
      { key: 'demo', label: 'Live demo URL', half: true },
      { key: 'paper', label: 'Paper URL' },
      { key: 'images', label: 'Screenshots', type: 'images' },
      { key: 'slug', label: 'Case-study URL', hint: 'Optional. Leave empty to use the name, e.g. /projects/hai-sentinel', half: true },
      { key: 'video', label: 'Demo video URL', hint: 'YouTube, Vimeo, Loom or .mp4 link (optional)', half: true },
      { key: 'problem', label: 'Case study: The problem', type: 'textarea', rows: 3, hint: 'Why this mattered. Empty = uses the short description' },
      { key: 'approach', label: 'Case study: My approach', type: 'textarea', rows: 5, hint: 'How you built it. New line = new paragraph. Empty = uses full details' },
      { key: 'results', label: 'Case study: Results', type: 'textarea', rows: 3, hint: 'Outcomes and numbers. Empty = uses highlights' },
      { key: 'learnings', label: "Case study: What I'd improve next", type: 'textarea', rows: 3, hint: 'Optional, but recruiters love this' },
      { key: 'featured', label: 'Featured (shown first)', type: 'bool' },
      { key: 'color', label: 'Accent colour', type: 'color' },
    ],
  },
  experience: {
    label: 'Experience',
    kind: 'list',
    title: (x) => `${x.role} · ${x.company}`,
    subtitle: (x) => x.period,
    blank: { role: 'New role', company: '', location: '', period: '', type: '', points: [], color: '' },
    fields: [
      { key: 'role', label: 'Role', half: true },
      { key: 'company', label: 'Company', half: true },
      { key: 'location', label: 'Location', half: true },
      { key: 'period', label: 'Period', hint: 'e.g. Dec 2026 – Present', half: true },
      { key: 'type', label: 'Tag', hint: 'e.g. Research' },
      { key: 'points', label: 'What you did', type: 'lines', hint: 'One bullet per line' },
      { key: 'color', label: 'Accent colour', type: 'color' },
    ],
  },
  publications: {
    label: 'Research',
    kind: 'list',
    title: (x) => x.title,
    subtitle: (x) => `${x.status} · ${x.year}`,
    blank: { title: 'New paper', venue: '', year: '', status: 'Published', link: '', color: '' },
    fields: [
      { key: 'title', label: 'Title', type: 'textarea', rows: 2 },
      { key: 'venue', label: 'Venue / journal' },
      { key: 'year', label: 'Year', half: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Published', 'Accepted', 'Under Review', 'Registered', 'Preprint'], half: true },
      { key: 'link', label: 'Link' },
      { key: 'color', label: 'Accent colour', type: 'color' },
    ],
  },
  skills: {
    label: 'Skills',
    kind: 'list',
    title: (x) => x.title,
    subtitle: (x) => `${(x.items || []).length} skills`,
    blank: { title: 'New group', items: [], color: '' },
    fields: [
      { key: 'title', label: 'Group name' },
      { key: 'items', label: 'Skills', type: 'tags' },
      { key: 'color', label: 'Accent colour', type: 'color' },
    ],
  },
  education: {
    label: 'Education',
    kind: 'list',
    title: (x) => x.institution,
    subtitle: (x) => x.period,
    blank: { institution: 'New school', degree: '', location: '', period: '', score: '', details: [] },
    fields: [
      { key: 'institution', label: 'Institution' },
      { key: 'degree', label: 'Degree' },
      { key: 'location', label: 'Location', half: true },
      { key: 'period', label: 'Period', half: true },
      { key: 'score', label: 'Scores' },
      { key: 'details', label: 'Extra lines', type: 'lines' },
    ],
  },
  stats: {
    label: 'Stats',
    kind: 'list',
    title: (x) => `${x.value}${x.suffix || ''} ${x.label}`,
    blank: { value: '0', suffix: '', label: 'New stat', sublabel: '', color: '' },
    fields: [
      { key: 'value', label: 'Value', hint: 'Numbers count up', half: true },
      { key: 'suffix', label: 'Suffix', hint: 'e.g. + or %', half: true },
      { key: 'label', label: 'Label', half: true },
      { key: 'sublabel', label: 'Small text', half: true },
      { key: 'color', label: 'Accent colour', type: 'color' },
    ],
  },
  achievements: {
    label: 'Awards',
    kind: 'list',
    title: (x) => x.title,
    subtitle: (x) => x.year,
    blank: { title: 'New achievement', detail: '', year: '', images: [], color: '' },
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'detail', label: 'Detail', type: 'textarea', rows: 2 },
      { key: 'year', label: 'Year' },
      { key: 'images', label: 'Photos (certificate, event, trophy)', type: 'images' },
      { key: 'color', label: 'Accent colour', type: 'color' },
    ],
  },
  leadership: {
    label: 'Leadership',
    kind: 'list',
    title: (x) => x.role,
    subtitle: (x) => x.org,
    blank: { role: 'New role', org: '' },
    fields: [{ key: 'role', label: 'Role' }, { key: 'org', label: 'Organisation' }],
  },
  books: {
    label: 'Books',
    kind: 'list',
    title: (x) => x.title,
    blank: { title: 'New book', detail: '' },
    fields: [{ key: 'title', label: 'Title' }, { key: 'detail', label: 'Detail' }],
  },
}

// Trim strings and drop empty lines/tags before saving.
export function clean(v) {
  if (Array.isArray(v)) {
    const out = v.map(clean)
    return out.every((x) => typeof x === 'string') ? out.filter((x) => x !== '') : out
  }
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]))
  return typeof v === 'string' ? v.trim() : v
}
