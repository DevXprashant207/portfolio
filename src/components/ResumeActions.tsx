import { resumeHref } from '../data/site'

export default function ResumeActions({ compact = false }: { compact?: boolean }) {
  const base = compact
    ? 'inline-flex min-h-9 items-center justify-center border px-3 text-[11px] font-medium transition-colors'
    : 'inline-flex min-h-11 items-center justify-center border px-4 text-[12px] font-medium transition-colors'

  return <div className="flex flex-wrap gap-2" role="group" aria-label="Resume">
    <a href={resumeHref} target="_blank" rel="noreferrer noopener" className={`${base} border-accent/60 text-accent hover:bg-accent hover:text-ink`}>
      View resume <span className="ml-1" aria-hidden>↗</span>
    </a>
    <a href={resumeHref} download="Prashant-Thakur-Resume.pdf" className={`${base} border-line text-muted hover:border-line-2 hover:text-bone`}>
      Download PDF
    </a>
  </div>
}
