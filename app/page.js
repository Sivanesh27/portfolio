'use client'

import { useState } from 'react'
import { usePortfolio, resumeHref } from '@/lib/api'
import { ScrollProgress, PageBackdrop } from '@/components/site/effects'
import { DNARail, ECGDivider, NeuralDivider, VitalsMonitor } from '@/components/site/bio'
import Navbar from '@/components/site/Navbar'
import Hero from '@/components/site/Hero'
import Projects from '@/components/site/Projects'
import { About, Experience, Research, Skills, Awards, Contact, Footer } from '@/components/site/Sections'
import ChatWidget from '@/components/site/ChatWidget'
import BlogSection from '@/components/site/BlogSection'

export default function Home() {
  const { data } = usePortfolio()
  const [chat, setChat] = useState(false)
  const resumeUrl = resumeHref(data)
  const p = data.profile || {}

  return (
    <main className="relative min-h-screen text-slate-900 overflow-x-clip">
      <PageBackdrop />
      <ScrollProgress />
      <DNARail />
      <Navbar name={p.name} resumeUrl={resumeUrl} />
      <Hero profile={p} stats={data.stats} resumeUrl={resumeUrl} onAsk={() => setChat(true)} />
      <About profile={p} stats={data.stats} education={data.education} />
      <ECGDivider label="Experience" />
      <Experience experience={data.experience} />
      <Projects projects={data.projects} />
      <NeuralDivider label="Research pathway" />
      <Research publications={data.publications} />
      <Skills skills={data.skills} />
      <Awards achievements={data.achievements} leadership={data.leadership} books={data.books} />
      <ECGDivider label="Writing" color="#7C3AED" color2="#0284C7" />
      <BlogSection />
      <Contact profile={p} onAsk={() => setChat(true)} />
      <VitalsMonitor profile={p} stats={data.stats} onAsk={() => setChat(true)} />
      <Footer name={p.name} />
      <ChatWidget open={chat} setOpen={setChat} profile={p} />
    </main>
  )
}
