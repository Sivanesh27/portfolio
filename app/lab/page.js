import LabView from '@/components/lab/LabView'

export const metadata = {
  title: 'Live ECG Lab',
  description:
    'Pick an ECG rhythm and watch a Pan-Tompkins heartbeat detector and HRV-based rhythm classifier run live in your browser. Built by Sivaneshakumar KS.',
  alternates: { canonical: '/lab' },
  openGraph: {
    title: 'Live ECG Lab | Sivaneshakumar KS',
    description: 'Real-time heartbeat detection and rhythm analysis, running entirely in your browser.',
    url: '/lab',
    type: 'website',
    images: [{ url: '/og?title=Live%20ECG%20Lab&tag=Interactive%20demo&sub=Heartbeat%20detection%20running%20in%20your%20browser', alt: 'Live ECG Lab' }],
  },
}

export default function LabPage() {
  return <LabView />
}
