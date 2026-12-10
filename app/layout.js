import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

function siteUrl() {
  let u = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '')
  if (!u) return 'https://sivaneshakumar.vercel.app'
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`
  try { return new URL(u).origin } catch { return 'https://sivaneshakumar.vercel.app' }
}
const SITE_URL = siteUrl()

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'K S Sivaneshakumar | Biomedical AI Engineer & Researcher',
  description:
    'Portfolio of K S Sivaneshakumar: Biomedical AI engineer, Research Intern at Acrophase IIT Madras, 3 IEEE/Springer papers, GATE AIR 372. Explainable healthcare AI, medical imaging and full-stack systems.',
  keywords: ['Sivaneshakumar', 'biomedical engineering', 'healthcare AI', 'machine learning', 'medical imaging', 'IEEE', 'portfolio'],
  openGraph: {
    title: 'K S Sivaneshakumar | Biomedical AI Engineer',
    description: 'Explainable healthcare AI, medical imaging research and full-stack builds.',
    url: SITE_URL,
    images: ['/profile.jpeg'],
    type: 'website',
  },
  icons: { icon: '/favicon.svg' },
}

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#FAFAF8' }

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-[#FAFAF8] text-slate-900" style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
