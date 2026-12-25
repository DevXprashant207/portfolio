import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { education, principles } from '../data/site'

export default function About(){
  return <section id="about" className="section"><div className="shell">
    <SectionHeading index="06" eyebrow="About" title="Curious about how the whole thing works." lead="The best engineering decisions connect a real human need to a system that can support it." />
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)] lg:gap-14">
      <Reveal><div className="relative pl-5 sm:pl-8"><span aria-hidden="true" className="absolute bottom-0 left-0 top-1 w-px bg-gradient-to-b from-accent via-accent/35 to-transparent"/><p className="font-display text-[clamp(1.45rem,2.8vw,2.35rem)] leading-[1.17] tracking-[-.045em]">I enjoy moving between the product question, the system design, and the details that make software dependable.</p><div className="mt-5 grid gap-4 text-[12px] leading-[1.85] text-muted sm:grid-cols-2"><p>My experience spans full-stack development, backend architecture, cloud infrastructure, and AI integrations. I’m currently building DevFlow AI and learning how agentic workflows can help with practical engineering work.</p><p>I’m drawn to clear interfaces, explicit system boundaries, human review at consequential steps, and verification that is part of the build rather than an afterthought.</p></div><div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4"><span className="eyebrow text-accent">Areas of focus</span><span className="text-[10px] text-muted">Software systems</span><span className="text-[10px] text-muted">Applied AI</span><span className="text-[10px] text-muted">Product engineering</span></div></div></Reveal>
      <Reveal delay={.08}><aside className="flex flex-col border-y border-line">
        <div className="grid grid-cols-[1fr_auto] items-end gap-4 border-b border-line py-5"><div><p className="eyebrow text-accent">Education</p><h3 className="mt-2 font-display text-[clamp(1.25rem,2vw,1.7rem)] leading-tight tracking-[-.035em]">{education.degree}</h3><p className="mt-1 text-[11px] text-muted">{education.institution}</p></div><span className="num text-[9px] text-muted">{education.dates}</span></div>
        <div className="py-4"><p className="eyebrow mb-2">Engineering philosophy</p>{principles.map((principle,index)=><div key={principle.k} className="group grid grid-cols-[24px_104px_1fr] gap-2 border-t border-line py-2.5 sm:grid-cols-[28px_120px_1fr]"><span className="num pt-0.5 text-[8px] text-accent">0{index+1}</span><h4 className="text-[11px] font-medium">{principle.k}</h4><p className="text-[10px] leading-relaxed text-muted transition-colors group-hover:text-bone">{principle.v}</p></div>)}</div>
      </aside></Reveal>
    </div>
  </div></section>
}
