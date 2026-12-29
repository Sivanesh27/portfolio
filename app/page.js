import Home from '@/components/site/Home'
import { getPortfolio } from '@/lib/site'

// Server-render the latest admin-edited content so crawlers see it; the browser still refreshes it live.
export const revalidate = 300

export default async function Page() {
  const { data, live } = await getPortfolio()
  return <Home initialData={live ? data : null} />
}
