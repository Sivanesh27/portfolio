import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sivaneshakumar.vercel.app'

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

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0B0F19' }

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-[#0B0F19] text-white" style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
