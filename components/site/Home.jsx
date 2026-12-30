'use client'

import { useState } from 'react'
import { usePortfolio, resumeHref } from '@/lib/api'
import { ScrollProgress, PageBackdrop } from '@/components/site/effects'
import { FlowBackground, ClickSparks } from '@/components/site/fx'
import { DNARail } from '@/components/site/bio'
import Navbar from '@/components/site/Navbar'
import Hero from '@/components/site/Hero'
import Projects from '@/components/site/Projects'
import { About, Experience, Research, Skills, Awards, Contact, Footer } from '@/components/site/Sections'
import ChatWidget from '@/components/site/ChatWidget'
import BlogSection from '@/components/site/BlogSection'

export default function Home({ initialData = null }) {
  const { data } = usePortfolio(initialData)
  const [chat, setChat] = useState(false)
  const resumeUrl = resumeHref(data)
  const p = data.profile || {}

  return (
    <main className="relative min-h-screen text-slate-900 overflow-x-clip">
      <PageBackdrop />
      <FlowBackground />
      <ClickSparks />
      <ScrollProgress />
      <DNARail />
      <Navbar name={p.name} resumeUrl={resumeUrl} />
      <Hero profile={p} stats={data.stats} resumeUrl={resumeUrl} onAsk={() => setChat(true)} />
      <About profile={p} stats={data.stats} education={data.education} />
      <Experience experience={data.experience} />
      <Projects projects={data.projects} />
      <Research publications={data.publications} />
      <Skills skills={data.skills} />
      <Awards achievements={data.achievements} leadership={data.leadership} books={data.books} />
      <BlogSection />
      <Contact profile={p} onAsk={() => setChat(true)} />
      <Footer name={p.name} />
      <ChatWidget open={chat} setOpen={setChat} profile={p} />
    </main>
  )
}
