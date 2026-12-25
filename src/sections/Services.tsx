import { useState } from 'react'
import SectionHeading from '../components/SectionHeading'
import Reveal from '../components/Reveal'
import { expertise, projects } from '../data/site'

const links: Record<string, string[]> = {
  '01': ['devflow-ai'], '02': ['event-booking', 'apstam', 'nebulahost'], '03': ['devflow-ai', 'nebulahost'],
  '04': ['event-booking', 'apstam', 'uphometuition', 'uddeshhya'], '05': ['event-booking', 'nebulahost'], '06': ['devflow-ai', 'event-booking'],
}
const positions: [number,number][] = [[17,25],[50,25],[83,25],[17,75],[50,75],[83,75]]
const wires: [number,number][] = [[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[0,4],[2,4]]

export default function Services() {
  const [active, setActive] = useState(0)
  const selected = expertise[active]
  const related = projects.filter((project) => links[selected.n]?.includes(project.slug))
  return <section id="engineering" className="section overflow-hidden">
    <div className="shell">
      <SectionHeading index="04" eyebrow="What I engineer" title="A connected engineering practice." lead="Capabilities overlap in real products. Explore the systems, technologies, and selected work that connect them." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,.75fr)] lg:gap-10">
        <Reveal className="relative">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full md:block">{wires.map(([a,b],i)=><line key={i} x1={positions[a][0]} y1={positions[a][1]} x2={positions[b][0]} y2={positions[b][1]} className={`ecosystem-wire ${active===a||active===b?'ecosystem-wire-active':''}`} />)}</svg>
          <div className="grid gap-2 sm:grid-cols-2 md:min-h-[350px] md:grid-cols-3 md:grid-rows-2 md:gap-3">
            {expertise.map((item,i)=><button key={item.n} type="button" aria-pressed={active===i} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onClick={()=>setActive(i)} className={`ecosystem-node group relative z-10 min-h-[100px] border p-4 text-left transition-[background-color,border-color,transform] duration-300 sm:min-h-[126px] md:min-h-0 md:backdrop-blur-sm ${active===i?'is-active border-accent/70 bg-ink-2 shadow-[0_0_40px_rgba(224,169,109,.07)]':'border-line bg-ink/75 hover:border-line-2'}`}>
              <div className="flex items-center justify-between"><span className={`num text-[9px] ${active===i?'text-accent':'text-muted'}`}>{item.n}</span><span className={`h-2 w-2 rounded-full border transition-colors ${active===i?'border-accent bg-accent shadow-[0_0_12px_rgba(224,169,109,.7)]':'border-muted/50'}`} /></div>
              <span className="mt-3 block max-w-[19ch] font-display text-[14px] leading-tight tracking-[-.02em] sm:text-[15px]">{item.title}</span>
              <span className="mt-2 block truncate text-[9px] text-muted">{item.tags.join(' · ')}</span>
            </button>)}
          </div>
        </Reveal>
        <Reveal delay={.1} className="relative flex min-h-[310px] flex-col border border-line bg-ink-2 p-5 sm:p-6">
          <span className="eyebrow text-accent">Capability / {selected.n}</span>
          <h3 className="mt-4 font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-tight tracking-[-.04em]">{selected.title}</h3>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">{selected.body}</p>
          <div className="mt-5"><p className="num text-[9px] tracking-[.12em] text-muted">TECHNOLOGIES & METHODS</p><div className="mt-2 flex flex-wrap gap-1.5">{selected.tags.map((tag)=><span key={tag} className="border border-accent/30 bg-accent/5 px-2 py-1 text-[10px] text-bone">{tag}</span>)}</div></div>
          <div className="mt-auto border-t border-line pt-4"><p className="num text-[9px] tracking-[.12em] text-muted">RELATED PROJECTS</p>{related.length?<div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">{related.map((project)=><a key={project.slug} href={`#project-${project.slug}`} className="text-[11px] text-bone transition-colors hover:text-accent">{project.title} <span aria-hidden>↗</span></a>)}</div>:<p className="mt-2 text-[11px] text-muted">No selected project currently mapped.</p>}</div>
        </Reveal>
      </div>
      <p className="mt-4 text-[10px] text-muted md:hidden">Tap a capability to explore the related technologies and work.</p>
    </div>
  </section>
}
