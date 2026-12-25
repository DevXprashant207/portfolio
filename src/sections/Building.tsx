import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { building } from '../data/site'

export default function Building() {
  return <section id="building" className="section"><div className="shell">
    <SectionHeading index="05" eyebrow="Current direction" title="Currently building. Constantly learning." lead="Active work and areas I’m exploring across applied AI, infrastructure, and product engineering." />
    <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">{building.map((item, i) => <Reveal key={item.title} delay={i * 0.04} className="border-t border-line py-6 lg:py-7"><span className="num text-[11px] text-accent">0{i + 1}</span><h3 className="mt-5 font-display text-xl leading-tight">{item.title}</h3><p className="mt-3 text-[14.5px] leading-relaxed text-muted">{item.body}</p></Reveal>)}</div>
  </div></section>
}
