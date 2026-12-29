// Blog metadata. The template keeps the site-name suffix on post titles set in [slug]/layout.js.
export const metadata = {
  title: { default: 'Blog', template: '%s | Sivaneshakumar KS' },
  description: 'Ideas, research notes and build logs by Sivaneshakumar KS on healthcare AI, biomedical engineering and full-stack development.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Blog | Sivaneshakumar KS',
    description: 'Ideas, research notes and build logs on healthcare AI, biomedical engineering and full-stack development.',
    url: '/blog',
    type: 'website',
  },
}

export default function BlogLayout({ children }) {
  return children
}
