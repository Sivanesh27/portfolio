import { notFound } from 'next/navigation'
import CaseStudyView from '@/components/projects/CaseStudyView'
import { getPortfolio, SITE_URL, SERVER_API_URL } from '@/lib/site'
import { findProject, projectSlug } from '@/lib/projects'

export const revalidate = 300

const abs = (u) => (!u ? '' : u.startsWith('/api/') ? SERVER_API_URL + u : u)
const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n)

export async function generateStaticParams() {
  const { data } = await getPortfolio()
  return (data.projects || []).filter(Boolean).map((p) => ({ slug: projectSlug(p) }))
}

export async function generateMetadata({ params }) {
  const { data } = await getPortfolio()
  const found = findProject(data.projects, params.slug)
  if (!found) return { title: 'Project not found' }
  const x = found.project
  const title = `${x.name}${x.subtitle ? `: ${x.subtitle}` : ''} | Case study`
  const description = clip(x.problem || x.description || x.details, 200)
  const og = `/og?${new URLSearchParams({ title: x.name, tag: 'Case study', sub: x.subtitle || x.category || '' })}`
  const image = abs((x.images || [])[0]) || og
  const url = `/projects/${params.slug}`
  return {
    title: { absolute: `${title} | Sivaneshakumar KS` },
    description,
    keywords: (x.tech || []).join(', ') || undefined,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'article', images: [{ url: image, alt: x.name }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default async function ProjectPage({ params }) {
  const { data, live } = await getPortfolio()
  const found = findProject(data.projects, params.slug)
  if (!found && live) notFound()
  const x = found?.project
  const ld = x && {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: x.name,
    headline: x.subtitle || x.name,
    description: clip(x.problem || x.description, 300),
    keywords: (x.tech || []).join(', ') || undefined,
    url: `${SITE_URL}/projects/${params.slug}`,
    image: abs((x.images || [])[0]) || undefined,
    author: { '@type': 'Person', name: 'Sivaneshakumar KS', url: SITE_URL },
    ...(x.github ? { codeRepository: x.github } : {}),
  }
  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />}
      <CaseStudyView slug={params.slug} initialData={data} />
    </>
  )
}
