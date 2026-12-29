import ResumePage from '@/components/resume/ResumePage'
import { getPortfolio } from '@/lib/site'

// Server-render the latest admin-edited resume; the browser still refreshes it (and handles PDF mode).
export const revalidate = 300

export default async function Page() {
  const { data, live } = await getPortfolio()
  return <ResumePage initialData={live ? data : null} />
}
