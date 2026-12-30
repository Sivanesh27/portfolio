import ForceLight from '@/components/site/ForceLight'
export const metadata = {
  title: 'Resume',
  description: 'Resume of Sivaneshakumar KS: Biomedical AI engineer, published researcher and full-stack developer.',
  alternates: { canonical: '/resume' },
  openGraph: {
    title: 'Resume | Sivaneshakumar KS',
    description: 'Education, research, experience and projects of Sivaneshakumar KS.',
    url: '/resume',
    type: 'profile',
  },
}

export default function ResumeLayout({ children }) {
  return (<><ForceLight />{children}</>)
}
