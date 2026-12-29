import { Inter } from 'next/font/google'
import './globals.css'
import { SITE_URL, SERVER_API_URL, getPortfolio } from '@/lib/site'
import Analytics from '@/components/site/Analytics'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

const TITLE = 'Sivaneshakumar KS | Biomedical Engineer, AI & Full-Stack Developer'
const DESCRIPTION =
  'Explore the portfolio of Sivaneshakumar KS, a Biomedical Engineering researcher, AI and Full-Stack Developer, published researcher, and technology enthusiast.'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s | Sivaneshakumar KS' },
  description: DESCRIPTION,
  keywords: ['Sivaneshakumar', 'Sivaneshakumar KS', 'Sivaneshakumar portfolio', 'K S Sivaneshakumar', 'biomedical engineering', 'healthcare AI', 'machine learning', 'medical imaging', 'full-stack developer', 'IEEE', 'portfolio'],
  authors: [{ name: 'Sivaneshakumar KS', url: SITE_URL }],
  creator: 'Sivaneshakumar KS',
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/',
    siteName: 'Sivaneshakumar KS',
    locale: 'en_IN',
    images: [{ url: '/profile.jpeg', alt: 'Sivaneshakumar KS' }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/profile.jpeg'] },
  icons: { icon: '/favicon.svg' },
}

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#FAFAF8' }

// Built from the admin-edited data, so profile changes reach Google too.
function structuredData(data) {
  const p = data.profile || {}
  const job = (data.experience || [])[0]
  const school = (data.education || [])[0]
  const photo = p.photo ? (p.photo.startsWith('/api/') ? SERVER_API_URL + p.photo : new URL(p.photo, SITE_URL).href) : `${SITE_URL}/profile.jpeg`
  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: p.name || 'K S Sivaneshakumar',
    alternateName: ['Sivaneshakumar KS', 'Sivaneshakumar', p.shortName].filter(Boolean),
    email: p.email ? `mailto:${p.email}` : undefined,
    homeLocation: p.location ? { '@type': 'Place', name: p.location } : undefined,
    worksFor: job?.company ? { '@type': 'Organization', name: job.company } : undefined,
    alumniOf: school?.institution ? { '@type': 'CollegeOrUniversity', name: school.institution } : undefined,
    knowsAbout: ['Biomedical Engineering', 'Healthcare AI', 'Machine Learning', 'Medical Imaging', 'Explainable AI', 'Full-Stack Development'],
    url: SITE_URL,
    image: photo,
    jobTitle: p.title || undefined,
    description: DESCRIPTION,
    sameAs: [p.linkedin, p.github].filter((u) => typeof u === 'string' && /^https?:\/\//.test(u)),
  }
  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'Sivaneshakumar KS',
    alternateName: ['Sivaneshakumar Portfolio', 'K S Sivaneshakumar'],
    url: SITE_URL,
    author: { '@id': `${SITE_URL}/#person` },
  }
  return [personLd, websiteLd]
}

export default async function RootLayout({ children }) {
  const { data } = await getPortfolio()
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-[#FAFAF8] text-slate-900" style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(data)).replace(/</g, '\\u003c') }} />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
