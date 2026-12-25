import { lazy, Suspense } from 'react'
import Cta from '../components/Cta'
import Reveal from '../components/Reveal'
import ResumeActions from '../components/ResumeActions'
import PortraitCard from '../components/PortraitCard'
import { contact } from '../data/site'

const NeuralBackdrop = lazy(() => import('../three/NeuralBackdrop'))

export default function Hero() {
  return <section id="top" className="relative isolate flex min-h-[min(860px,100svh)] flex-col justify-center overflow-hidden border-b border-line pb-12 pt-24 md:pb-16 md:pt-28">
    <Suspense fallback={<div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_42%,rgba(224,169,109,.1),transparent_48%)]" />}><NeuralBackdrop /></Suspense>
    <div className="shell relative z-10 grid flex-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,.75fr)] lg:gap-16">
      <div className="max-w-[760px]">
        <Reveal delay={0.02}><div className="mb-7 flex flex-wrap items-center gap-3"><span className="eyebrow text-accent">Software engineer · Applied AI</span><span className="h-px w-8 bg-accent/50" /><span className="num text-[10px] text-muted">BASED IN INDIA</span></div></Reveal>
        <Reveal delay={0.08}><h1 className="font-display text-[clamp(2.8rem,7.1vw,6.1rem)] leading-[.88] tracking-[-.07em]">Prashant<br /><span className="text-bone">Thakur<span className="text-accent">.</span></span></h1></Reveal>
        <Reveal delay={0.16}><p className="mt-8 max-w-[54ch] font-display text-[clamp(1.2rem,2.25vw,1.8rem)] leading-[1.3] tracking-[-.035em]">Building <span className="text-accent">agentic AI</span>, resilient backend systems, and products made for real work.</p></Reveal>
        <Reveal delay={0.22}><p className="mt-4 max-w-[59ch] text-[14px] leading-[1.8] text-muted md:text-[15px]">Currently building DevFlow AI and working across backend engineering, full-stack products, cloud infrastructure, and AI integrations.</p></Reveal>
        <Reveal delay={0.28}><div className="mt-7 flex flex-wrap items-center gap-3"><Cta href="#projects">Explore selected work <span aria-hidden>↘</span></Cta><ResumeActions /></div></Reveal>
        <Reveal delay={0.34}><div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-[11px] text-muted"><span className="inline-flex items-center gap-2"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/50 motion-reduce:animate-none" /><span className="relative h-2 w-2 rounded-full bg-emerald-400" /></span>{contact.availability}</span><a href={contact.github} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-accent">GitHub ↗</a><a href={contact.linkedin} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-accent">LinkedIn ↗</a><a href={contact.medium} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-accent">Writing ↗</a></div></Reveal>
      </div>
      <Reveal delay={0.18} className="mx-auto w-full max-w-[360px] lg:max-w-[430px]"><PortraitCard /></Reveal>
    </div>
    <div className="shell relative z-10 mt-10 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-line pt-5 sm:grid-cols-4">
      {[['01','Applied AI'],['02','Backend systems'],['03','Product engineering'],['04','Cloud & reliability']].map(([n,label],i)=><Reveal key={n} delay={.32+i*.04}><div className="flex items-center gap-3"><span className="num text-[9px] text-accent">{n}</span><span className="text-[11px] text-muted">{label}</span></div></Reveal>)}
    </div>
  </section>
}
