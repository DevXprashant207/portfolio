import { useRef, useState } from 'react'
import SectionHeading from '../components/SectionHeading'
import Reveal from '../components/Reveal'
import ProjectVisual from '../components/ProjectVisual'
import { projects, contact } from '../data/site'
import type { Project, ProjectCategory } from '../data/site'

function Detail({ p }: { p: Project }) {
  return <div className="grid gap-8 border-t border-line pt-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(220px,.8fr)] lg:gap-10">
    <div>
      <div className="grid gap-5 sm:grid-cols-2"><div><p className="eyebrow mb-2">The problem</p><p className="text-[13px] leading-relaxed text-muted">{p.problem}</p></div><div><p className="eyebrow mb-2">Implementation</p><p className="text-[13px] leading-relaxed text-muted">{p.solution}</p></div></div>
      <div className="mt-7"><p className="eyebrow mb-2">Architecture</p><p className="text-[13px] leading-relaxed text-muted">{p.architecture}</p></div>
      <div className="mt-7"><p className="eyebrow mb-2">Selected capabilities</p><ul className="grid gap-x-6 sm:grid-cols-2">{p.features.map((feature)=><li key={feature} className="flex gap-2 border-t border-line py-2.5 text-[11px] leading-relaxed text-muted"><span className="text-accent">↳</span>{feature}</li>)}</ul></div>
      <div className="mt-6"><p className="eyebrow mb-2">Engineering decisions</p><ul className="grid gap-3 md:grid-cols-3">{p.decisions.map((decision,i)=><li key={decision.title} className="border-t border-line pt-3"><span className="num text-[9px] text-accent">0{i+1}</span><h5 className="mt-1 text-[12px] font-medium">{decision.title}</h5><p className="mt-1 text-[11px] leading-relaxed text-muted">{decision.body}</p></li>)}</ul></div>
    </div>
    <aside className="min-w-0">
      {p.shots?.length ? <div className="space-y-3">{p.shots.map((shot)=><figure key={shot.caption} className="overflow-hidden border border-line bg-ink"><img src={shot.src} alt={`${p.title}: ${shot.caption}`} loading="lazy" decoding="async" className="block max-h-[440px] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.015]"/><figcaption className="border-t border-line px-3 py-2 font-mono text-[8px] tracking-[.12em] text-muted">{shot.caption}</figcaption></figure>)}</div>:<ProjectVisual visual={p.visual}/>}
      <div className="mt-5"><p className="eyebrow mb-2">Technology</p><div className="flex flex-wrap gap-1.5">{p.stack.map((technology)=><span key={technology} className="border border-line px-2 py-1 text-[10px] text-bone/80">{technology}</span>)}</div>{p.experimental?.length?<div className="mt-4 border-l border-accent/50 pl-3"><p className="eyebrow mb-1 text-accent">Prototype boundary</p><ul className="space-y-1 text-[11px] leading-relaxed text-muted">{p.experimental.map((item)=><li key={item}>{item}</li>)}</ul></div>:null}</div>
    </aside>
  </div>
}

function Row({ p, featured=false }: { p: Project; featured?: boolean }) {
  const [open,setOpen]=useState(false)
  const card=useRef<HTMLElement>(null)
  const move=(event:React.PointerEvent<HTMLElement>)=>{
    if(!window.matchMedia('(pointer:fine)').matches||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return
    const rect=event.currentTarget.getBoundingClientRect();const dx=(event.clientX-rect.left)/rect.width-.5;const dy=(event.clientY-rect.top)/rect.height-.5
    event.currentTarget.style.transform=`perspective(1300px) rotateX(${-dy*1.5}deg) rotateY(${dx*1.7}deg) translateY(-2px)`
  }
  const reset=(event:React.PointerEvent<HTMLElement>)=>{event.currentTarget.style.transform=''}
  return <article id={`project-${p.slug}`} ref={card} onPointerMove={move} onPointerLeave={reset} className={`project-card group overflow-hidden border-t border-line transition-[border-color,transform] duration-500 hover:border-accent/45 ${featured?'md:col-span-2 md:grid md:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]':''}`}>
    <div className={`relative overflow-hidden border-b border-line bg-ink ${featured?'aspect-[16/10] md:aspect-auto md:min-h-[380px]':'aspect-[16/10]'}`}>
      {p.shots?.[0]?<img src={p.shots[0].src} alt={`${p.title}: ${p.shots[0].caption}`} loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.035]"/>:<ProjectVisual visual={p.visual}/>}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/80 to-transparent"/>
      <span className="absolute left-3 top-3 border border-white/15 bg-ink/85 px-2 py-1 font-mono text-[8px] tracking-[.1em] text-bone/80">{p.status}</span>
      <span className="absolute bottom-3 left-3 font-mono text-[9px] tracking-[.14em] text-white/55">{p.year} / {p.index}</span>
    </div>
    <div className={`flex min-w-0 flex-col py-4 sm:py-5 ${featured?'md:px-5 md:py-6 lg:px-7':''}`}>
      <div className="flex items-start justify-between gap-4"><div><p className="eyebrow text-accent">{p.kind}</p><h3 className="mt-2 font-display text-[clamp(1.45rem,2.6vw,2.2rem)] leading-tight tracking-[-.045em]">{p.title}</h3></div><span aria-hidden="true" className="font-display text-2xl text-accent/80 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span></div>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">{p.summary}</p>{p.client&&<p className="mt-2 text-[10px] text-accent">{p.client}</p>}
      <div className="mt-4 flex flex-wrap gap-1.5">{p.stack.slice(0,5).map((technology)=><span key={technology} className="border border-line/80 bg-white/[.015] px-2 py-1 text-[9px] text-bone/75">{technology}</span>)}{p.stack.length>5&&<span className="px-1 py-1 text-[9px] text-muted">+{p.stack.length-5}</span>}</div>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
        {p.demo&&<a href={p.demo.href} target="_blank" rel="noreferrer noopener" className="text-[10px] text-accent hover:underline">Visit project ↗</a>}
        {p.link&&<a href={p.link.href} target="_blank" rel="noreferrer noopener" className="text-[10px] text-accent hover:underline">Repository ↗</a>}
        <button type="button" onClick={()=>setOpen((value)=>!value)} aria-expanded={open} className="ml-auto inline-flex min-h-8 items-center gap-2 text-[10px] text-bone underline decoration-line underline-offset-4 transition-colors hover:text-accent">{open?'Close case study':'Open case study'}<span aria-hidden="true" className={`transition-transform ${open?'rotate-45':''}`}>+</span></button>
      </div>
      <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${open?'grid-rows-[1fr] opacity-100':'grid-rows-[0fr] opacity-0'}`}><div className="min-h-0 overflow-hidden">{open&&<Detail p={p}/>}</div></div>
    </div>
  </article>
}

export default function Work() {
  const [filter,setFilter]=useState<'All'|ProjectCategory>('All')
  const filters:('All'|ProjectCategory)[]=['All','Agentic AI','Full Stack','Backend','Cloud & Infrastructure','Client Projects']
  const visible=filter==='All'?projects:projects.filter((project)=>project.categories.includes(filter))
  return <section id="projects" className="section"><div className="shell">
    <SectionHeading index="03" eyebrow="Selected projects" title="Systems shaped around real problems." lead="A selection of product, backend, AI, and infrastructure work. Each case study separates verified capabilities from exploratory boundaries." />
    <div className="mb-6 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter projects">{filters.map((item)=><button key={item} type="button" aria-pressed={filter===item} onClick={()=>setFilter(item)} className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] transition-all ${filter===item?'border-accent bg-accent/10 text-accent':'border-line text-muted hover:border-line-2 hover:text-bone'}`}>{item}</button>)}</div>
    <div className="grid items-start gap-3 sm:gap-4 md:grid-cols-2">{visible.map((project,i)=><Reveal key={project.slug} delay={(i%2)*.06} className={project.slug==='devflow-ai'&&filter==='All'?'md:col-span-2':''}><Row p={project} featured={project.slug==='devflow-ai'&&filter==='All'}/></Reveal>)}</div>
    <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3 border-t border-line pt-5"><p className="text-[12px] text-muted">More experiments and repositories on <a href={contact.github} target="_blank" rel="noreferrer noopener" className="text-bone underline underline-offset-4 hover:text-accent">GitHub ↗</a>.</p><a href="#contact" className="text-[11px] text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent">Discuss a project ↗</a></div>
  </div></section>
}
