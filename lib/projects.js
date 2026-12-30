// Project URL slugs, shared by the case-study pages, the homepage and the sitemap (server-safe).
export const slugify = (s) =>
  String(s || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'project'

export const projectSlug = (p = {}) => slugify(p.slug || p.name)

export const findProject = (projects = [], slug = '') => {
  const list = Array.isArray(projects) ? projects.filter(Boolean) : []
  const i = list.findIndex((p) => projectSlug(p) === slug)
  return i < 0 ? null : { project: list[i], index: i, prev: list[i - 1] || null, next: list[i + 1] || null }
}
