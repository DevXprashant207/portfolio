import { useState } from 'react'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { experiences } from '../data/site'

export default function Experience() {
  const [open, setOpen] = useState<number | null>(0)
  return <section id="experience" className="section overflow-hidden"><div className="shell">
    <SectionHeading index="01" eyebrow="Experience" title="Engineering across products and teams." lead="A journey through team-based and independent engineering, with the scope grounded in the work performed." />
    <div className="relative ml-2 border-l border-line pl-7 sm:ml-4 sm:pl-12">
      <span aria-hidden="true" className="timeline-progress absolute -left-px top-0 h-full w-px origin-top bg-gradient-to-b from-accent via-accent/35 to-transparent" />
      {experiences.map((item,i)=>{
        const expanded=open===i
        const identity=item.organization.split(/[ /]/).filter(Boolean).map((part)=>part[0]).join('').slice(0,3).toUpperCase()
        return <Reveal key={item.title} delay={i*.1} className="relative pb-5 last:pb-0">
          <span aria-hidden="true" className={`timeline-node absolute -left-[33px] top-6 h-2.5 w-2.5 border ${expanded?'border-accent bg-accent shadow-[0_0_18px_rgba(224,169,109,.5)]':'border-muted bg-ink'}`} />
          <article className={`overflow-hidden border transition-colors duration-300 ${expanded?'border-line-2 bg-ink-2':'border-line bg-ink/30 hover:border-line-2'}`}>
            <button type="button" aria-expanded={expanded} onClick={()=>setOpen(expanded?null:i)} className="grid w-full gap-4 p-4 text-left sm:grid-cols-[52px_minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:p-6">
              <span aria-hidden="true" className="flex h-[52px] w-[52px] items-center justify-center border border-accent/35 bg-accent/5 font-display text-[15px] tracking-[-.03em] text-accent">{identity}</span>
              <span className="min-w-0"><span className="eyebrow block">{item.type}</span><span className="mt-1 block font-display text-[clamp(1.15rem,2vw,1.55rem)] leading-tight tracking-[-.035em]">{item.title}</span><span className="mt-1 block text-[13px] text-muted">{item.organization}</span></span>
              <span className="flex items-center justify-between gap-5 sm:block sm:text-right"><span className="num block text-[10px] text-muted sm:max-w-[200px] sm:leading-relaxed">{item.dates}</span><span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-full border border-line text-accent transition-transform ${expanded?'rotate-45':''}`}>+</span></span>
            </button>
            <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${expanded?'grid-rows-[1fr] opacity-100':'grid-rows-[0fr] opacity-0'}`}><div className="min-h-0 overflow-hidden"><div className="grid gap-5 border-t border-line px-4 pb-5 pt-4 sm:grid-cols-[1fr_auto] sm:px-6 sm:pb-6"><div><p className="num mb-2 text-[9px] tracking-[.12em] text-muted">CONTRIBUTION SUMMARY</p><p className="max-w-[68ch] text-[13px] leading-relaxed text-muted">{item.body}</p><ul className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">{item.contributions.map((contribution)=><li key={contribution} className="flex gap-2 text-[10px] text-bone/80"><span aria-hidden="true" className="text-accent">↳</span>{contribution}</li>)}</ul></div><div className="sm:max-w-[340px]"><p className="num mb-2 text-[9px] tracking-[.12em] text-muted">TECHNOLOGY & PRACTICE</p><div className="flex flex-wrap gap-1.5">{item.technologies.map((technology)=><span key={technology} className="border border-line px-2 py-1 text-[10px] text-bone/80">{technology}</span>)}</div></div></div></div></div>
          </article>
        </Reveal>
      })}
    </div>
  </div></section>
}
