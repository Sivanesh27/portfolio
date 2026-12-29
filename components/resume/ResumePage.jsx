'use client'

import { useEffect } from 'react'
import { ArrowLeft, Printer } from 'lucide-react'
import { usePortfolio, API_URL } from '@/lib/api'
import ResumeDocument from '@/components/resume/ResumeDocument'

export default function ResumePage({ initialData = null }) {
  const { data, live } = usePortfolio(initialData)
  const r = data.resume || {}

  // An uploaded PDF takes priority: send the visitor straight to it.
  useEffect(() => {
    if (live && r.mode === 'pdf' && r.pdfFileId && API_URL) window.location.replace(`${API_URL}/api/resume/download`)
  }, [live, r.mode, r.pdfFileId])

  useEffect(() => {
    if (!live && API_URL) return
    if (new URLSearchParams(window.location.search).get('print') === '1') setTimeout(() => window.print(), 400)
  }, [live])

  useEffect(() => { document.title = `${data.profile?.name || 'Resume'} – Resume` }, [data.profile?.name])

  return (
    <div className="min-h-screen bg-neutral-200 py-6 sm:py-10 print:bg-white print:p-0">
      <div className="no-print max-w-[210mm] mx-auto px-3 mb-4 flex items-center justify-between gap-3">
        <a href="/" className="inline-flex items-center gap-1.5 text-sm text-neutral-700 hover:text-black"><ArrowLeft size={16} /> Portfolio</a>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black text-white text-sm font-medium">
          <Printer size={16} /> Download PDF
        </button>
      </div>
      <div className="no-print max-w-[210mm] mx-auto px-3 -mt-2 mb-3 text-xs text-neutral-500 text-right">In the print window choose “Save as PDF”.</div>

      <div className="resume-sheet bg-white mx-auto shadow-xl w-full max-w-[210mm] min-h-[297mm] px-[6vw] sm:px-[14mm] py-[12mm] overflow-x-auto">
        {r.mode === 'custom' && r.html ? (
          <div className="resume-doc" dangerouslySetInnerHTML={{ __html: r.html }} />
        ) : (
          <ResumeDocument data={data} />
        )}
      </div>
    </div>
  )
}
