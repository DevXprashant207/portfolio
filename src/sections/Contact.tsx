import { useState } from 'react'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { contact } from '../data/site'

type Status='idle'|'sending'|'sent'|'error'
const field='w-full rounded-sm border border-line bg-ink px-3.5 py-3 text-[13px] text-bone placeholder:text-muted/60 outline-none transition-[border-color,box-shadow,background-color] focus:border-accent/75 focus:bg-ink-2 focus:shadow-[0_0_0_3px_rgba(224,169,109,.08)]'
const label='mb-1.5 block font-mono text-[9px] tracking-[.14em] text-muted'
const socials=[['GitHub',contact.github],['LinkedIn',contact.linkedin],['Medium',contact.medium],['X',contact.x]]

export default function Contact() {
  const [status,setStatus]=useState<Status>('idle')
  const [fallback,setFallback]=useState('')
  const onSubmit=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();const form=event.currentTarget;const data=new FormData(form);const get=(key:string)=>String(data.get(key)||'').trim();if(get('_honey'))return
    const body=`Name: ${get('name')}\nEmail: ${get('email')}\n\n${get('message')}`
    setFallback(`mailto:${contact.email}?subject=${encodeURIComponent(`Portfolio enquiry — ${get('name')}`)}&body=${encodeURIComponent(body)}`);setStatus('sending')
    try{const response=await fetch(contact.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:get('name'),email:get('email'),message:get('message'),_subject:`Portfolio enquiry — ${get('name')}`,_template:'table',_captcha:'false'})});if(!response.ok)throw new Error(String(response.status));setStatus('sent');form.reset()}catch{setStatus('error')}
  }
  return <section id="contact" className="section relative overflow-hidden">
    <div className="shell"><SectionHeading index="07" eyebrow="Contact" title="Let’s build the next useful thing." lead="Open to engineering opportunities, thoughtful collaborations, and software problems worth solving." />
      <div className="grid gap-5 lg:grid-cols-[minmax(300px,.8fr)_minmax(0,1.2fr)] lg:gap-8">
        <Reveal><aside className="relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden border border-line bg-ink-2 p-5 sm:p-7">
          <svg aria-hidden="true" viewBox="0 0 440 260" className="pointer-events-none absolute right-0 top-0 h-[62%] w-[78%] text-accent"><path className="contact-flow" d="M100 36h74v48h90v54h112m-276 0h74v72h156" fill="none" stroke="currentColor" strokeOpacity=".25" strokeDasharray="3 9"/><g fill="#0d0d10" stroke="currentColor" strokeOpacity=".52"><rect x="93" y="29" width="14" height="14"/><rect x="237" y="77" width="14" height="14"/><rect x="369" y="131" width="14" height="14"/><rect x="313" y="203" width="14" height="14"/></g><path d="M369 131h12" stroke="currentColor" strokeWidth="2"/></svg>
          <div className="relative z-10"><p className="eyebrow text-accent">Start a conversation</p><h3 className="mt-3 max-w-[12ch] font-display text-[clamp(1.8rem,3.3vw,2.6rem)] leading-[1.02] tracking-[-.055em]">Good work starts with a clear problem.</h3><p className="mt-3 max-w-[38ch] text-[12px] leading-relaxed text-muted">Tell me what you’re building, where the hard part is, or what kind of role you have in mind.</p></div>
          <div className="relative z-10 mt-8"><a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 border-b border-accent/50 pb-1 font-display text-[15px] text-bone transition-colors hover:text-accent">{contact.email}<span className="text-accent">↗</span></a><div className="mt-5 grid grid-cols-2 gap-2">{socials.map(([name,href])=><a key={name} href={href} target="_blank" rel="noreferrer noopener" className="group flex min-h-10 items-center justify-between border border-line px-3 text-[10px] text-muted transition-colors hover:border-accent/45 hover:text-bone"><span>{name}</span><span aria-hidden="true" className="text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span></a>)}</div></div>
        </aside></Reveal>
        <Reveal delay={.08}><div className="border border-line bg-ink-2 p-4 sm:p-6 lg:p-7"><div className="mb-5 flex items-center justify-between border-b border-line pb-4"><div><p className="eyebrow">Project enquiry</p><p className="mt-1 text-[10px] text-muted">Fields marked * are required.</p></div><span className="num text-[9px] text-accent">01 — 03</span></div>
          <form onSubmit={onSubmit} className="grid gap-x-4 gap-y-4 sm:grid-cols-2"><div><label className={label} htmlFor="name">YOUR NAME *</label><input id="name" name="name" required autoComplete="name" maxLength={120} className={field} placeholder="Prashant Thakur"/></div><div><label className={label} htmlFor="email">EMAIL ADDRESS *</label><input id="email" name="email" type="email" required autoComplete="email" maxLength={254} className={field} placeholder="you@company.com"/></div><div className="sm:col-span-2"><label className={label} htmlFor="message">WHAT SHOULD WE TALK ABOUT? *</label><textarea id="message" name="message" required rows={5} maxLength={5000} className={`${field} min-h-[132px] resize-y`} placeholder="A role, a product, a technical challenge…"/></div><input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden"/><div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 sm:col-span-2"><button type="submit" disabled={status==='sending'} className="group inline-flex min-h-11 items-center gap-4 bg-accent px-5 text-[11px] font-medium text-ink transition-colors hover:bg-bone disabled:cursor-wait disabled:opacity-60">{status==='sending'?'Sending…':'Send message'}<span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span></button><p aria-live="polite" className="max-w-[34ch] text-[10px] leading-relaxed text-muted">{status==='sent'?'Message sent. Thanks for reaching out.':status==='error'?<>Could not send right now. <a className="text-accent underline" href={fallback}>Open a prefilled email.</a></>:status==='sending'?'Sending your message securely…':'Your message will go directly to my inbox.'}</p></div></form>
        </div></Reveal>
      </div>
    </div>
  </section>
}
