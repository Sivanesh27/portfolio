import ForceLight from '@/components/site/ForceLight'
export const metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }) {
  return (<><ForceLight />{children}</>)
}
