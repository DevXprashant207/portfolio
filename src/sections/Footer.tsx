import { contact, nav } from '../data/site'

const socials=[['GitHub',contact.github],['LinkedIn',contact.linkedin],['Medium',contact.medium],['X',contact.x]]

export default function Footer() {
  return <footer className="border-t border-line bg-ink-2/40">
    <div className="shell py-8 sm:py-10">
      <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end"><div><a href="#top" className="font-display text-[clamp(1.5rem,3vw,2.2rem)] tracking-[-.05em]">Prashant Thakur<span className="text-accent">.</span></a><p className="eyebrow mt-2">Software engineering · Applied AI · Backend systems</p></div><a href="#contact" className="group inline-flex min-h-10 items-center gap-4 border border-line px-4 text-[10px] text-muted transition-colors hover:border-accent/50 hover:text-bone">Have a problem to solve?<span aria-hidden="true" className="text-accent transition-transform group-hover:translate-x-1">↗</span></a></div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-4"><nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-2">{nav.map((item)=><a key={item.href} href={item.href} className="text-[10px] text-muted transition-colors hover:text-bone">{item.label}</a>)}<a href="#contact" className="text-[10px] text-muted transition-colors hover:text-bone">Contact</a></nav><div className="flex flex-wrap gap-x-4 gap-y-2">{socials.map(([name,href])=><a key={name} href={href} target="_blank" rel="noreferrer noopener" aria-label={`${name} profile (opens in a new tab)`} className="text-[10px] text-muted transition-colors hover:text-accent">{name} ↗</a>)}</div></div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2"><p className="num text-[8px] tracking-[.12em] text-muted">© {new Date().getFullYear()} PRASHANT THAKUR</p><a href="#top" className="num text-[8px] tracking-[.12em] text-muted transition-colors hover:text-accent">BACK TO TOP ↑</a></div>
    </div>
  </footer>
}
