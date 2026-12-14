import { Inter } from 'next/font/google'
import './globals.css'
import { SITE_URL } from '@/lib/site'
import seed from '@/backend/src/seed-data.js'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

const TITLE = 'Sivaneshakumar KS | Biomedical Engineer, AI & Full-Stack Developer'
const DESCRIPTION =
  'Explore the portfolio of Sivaneshakumar KS, a Biomedical Engineering researcher, AI and Full-Stack Developer, published researcher, and technology enthusiast.'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s | Sivaneshakumar KS' },
  description: DESCRIPTION,
  keywords: ['Sivaneshakumar', 'Sivaneshakumar KS', 'K S Sivaneshakumar', 'biomedical engineering', 'healthcare AI', 'machine learning', 'medical imaging', 'full-stack developer', 'IEEE', 'portfolio'],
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

const p = seed.profile || {}
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: p.name || 'K S Sivaneshakumar',
  alternateName: 'Sivaneshakumar KS',
  url: SITE_URL,
  image: `${SITE_URL}/profile.jpeg`,
  jobTitle: p.title,
  description: DESCRIPTION,
  sameAs: [p.linkedin, p.github].filter(Boolean),
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-[#FAFAF8] text-slate-900" style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd).replace(/</g, '\\u003c') }} />
        {children}
      </body>
    </html>
  )
}
