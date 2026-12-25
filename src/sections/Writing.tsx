import { useEffect, useState } from 'react'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { contact } from '../data/site'

type Article={title:string;url:string;publishedAt:string|null;excerpt:string;coverImage?:string|null}
type Response={data:Article[];stale:boolean}
const formatDate=(value:string)=>new Intl.DateTimeFormat(undefined,{dateStyle:'medium'}).format(new Date(value))

function ArticleArtwork({title}:{title:string}){
  const production=/production|machine|deploy|release/i.test(title)
  const ai=/agent|model|ai|llm/i.test(title)
  return <div className={`article-art article-art-${production?'release':ai?'agent':'systems'} relative flex h-full min-h-[190px] items-center justify-center overflow-hidden`}>
    <svg viewBox="0 0 480 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <path className="article-trace" d={production?'M38 78h112l32 36h55l29 42h45l44 38h88':'M38 188h86l42-55h68l36 33h58l38-65h77'} fill="none" stroke="#e0a96d" strokeOpacity=".6" strokeWidth="2"/>
      <path d="M38 232H442M70 44V256M412 44V256" fill="none" stroke="rgba(255,255,255,.09)" strokeDasharray="2 8"/>
      {production?<><rect x="72" y="82" width="116" height="92" rx="2" fill="rgba(255,255,255,.025)" stroke="rgba(255,255,255,.17)"/><path d="M84 98h42m-42 12h68m-68 12h58" stroke="rgba(236,236,238,.38)"/><text x="84" y="158" fill="#e0a96d" fontSize="9" letterSpacing="2">LOCAL / OK</text><path d="M300 130l27 47h-54z" fill="rgba(224,169,109,.09)" stroke="#e0a96d" strokeOpacity=".7"/><path d="M300 144v15m0 7v2" stroke="#e0a96d" strokeWidth="2"/><text x="344" y="141" fill="rgba(236,236,238,.62)" fontSize="9" letterSpacing="2">PRODUCTION</text><text x="344" y="157" fill="rgba(236,236,238,.4)" fontSize="8" letterSpacing="1">CHECK THE WHOLE SYSTEM</text></>:ai?<><path d="M240 65v170M70 150h340M120 105l240 90M360 105L120 195" stroke="rgba(255,255,255,.14)"/><path d="M240 65v170M70 150h340" stroke="#e0a96d" strokeOpacity=".6" strokeDasharray="4 9"/><circle cx="240" cy="150" r="28" fill="rgba(224,169,109,.1)" stroke="#e0a96d"/><text x="240" y="154" textAnchor="middle" fill="#e0a96d" fontSize="10" letterSpacing="2">AI</text>{[[120,105],[360,105],[120,195],[360,195],[70,150],[410,150]].map(([x,y],i)=><rect key={i} x={x-4} y={y-4} width="8" height="8" fill={i%2?'#ddd':'#e0a96d'} opacity=".8"/>)}</>:<><path d="M80 80h320v140H80zM104 108h112m-112 14h70m96 18h84m-84 14h120m-190 14h95" fill="none" stroke="rgba(255,255,255,.2)"/><path d="M216 80v140M80 178h320" stroke="#e0a96d" strokeOpacity=".55"/><rect x="105" y="154" width="7" height="7" fill="#e0a96d"/><rect x="313" y="138" width="7" height="7" fill="#e0a96d"/></>}
    </svg>
    <span className="article-art-label absolute bottom-3 left-3 font-mono text-[8px] tracking-[.16em]">EDITORIAL ILLUSTRATION</span>
    <span aria-hidden="true" className="article-art-index absolute right-3 top-3 font-mono text-[8px] tracking-[.12em]">{production?'FIELD NOTE 01':ai?'FIELD NOTE 02':'FIELD NOTE'}</span>
  </div>
}

function ArticleCard({article}:{article:Article}){
  return <article className="article-card group grid overflow-hidden border-y border-line bg-ink-2/55 transition-colors hover:border-accent/45 sm:grid-cols-[minmax(210px,.7fr)_minmax(0,1.3fr)]">
    <div className="relative min-h-[190px] overflow-hidden border-b border-line sm:border-b-0 sm:border-r">{article.coverImage?<img src={article.coverImage} alt={`Cover image for “${article.title}”`} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"/>:<ArticleArtwork title={article.title}/>}<span className="absolute left-3 top-3 border border-white/15 bg-ink/80 px-2 py-1 font-mono text-[8px] tracking-[.12em] text-white/75">MEDIUM</span></div>
    <div className="flex min-w-0 flex-col justify-center p-4 sm:p-6 lg:p-8"><div className="flex flex-wrap items-center justify-between gap-2"><span className="eyebrow text-accent">Engineering journal</span>{article.publishedAt&&<time dateTime={article.publishedAt} className="num text-[9px] text-muted">{formatDate(article.publishedAt)}</time>}</div><h3 className="mt-4 max-w-[26ch] font-display text-[clamp(1.45rem,2.8vw,2.35rem)] leading-[1.06] tracking-[-.045em]">{article.title}</h3>{article.excerpt&&<p className="mt-3 max-w-[62ch] text-[11px] leading-[1.8] text-muted">{article.excerpt}</p>}<a href={article.url} target="_blank" rel="noreferrer noopener" className="mt-5 inline-flex w-fit items-center gap-2 border-b border-accent/40 pb-1 text-[10px] text-bone transition-colors hover:text-accent">Read article <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">↗</span></a></div>
  </article>
}

export default function Writing(){
  const [result,setResult]=useState<Response|null>(null);const [error,setError]=useState(false);const [loading,setLoading]=useState(true)
  useEffect(()=>{const controller=new AbortController();const timeout=window.setTimeout(()=>controller.abort(),10_000);fetch('/api/writing',{signal:controller.signal}).then(async(response)=>{const body=await response.json();if(!response.ok)throw new Error('Feed unavailable');return body as Response}).then(setResult).catch(()=>setError(true)).finally(()=>{window.clearTimeout(timeout);setLoading(false)});return()=>{window.clearTimeout(timeout);controller.abort()}},[])
  return <section id="writing" className="section"><div className="shell"><SectionHeading index="05" eyebrow="Writing" title="Ideas from the engineering bench." lead="Field notes on building software, applied AI, and the systems underneath."/>
    {loading&&<div role="status" aria-label="Loading articles" className="grid animate-pulse border-y border-line sm:grid-cols-[.7fr_1.3fr]"><div className="min-h-[190px] bg-white/[.035]"/><div className="p-5"><div className="h-3 w-28 bg-white/10"/><div className="mt-5 h-7 w-4/5 bg-white/[.08]"/><div className="mt-3 h-3 w-full bg-white/[.05]"/></div></div>}
    {!loading&&result?.data.length?<div className={`grid gap-x-4 gap-y-5 ${result.data.length>1?'lg:grid-cols-2':''}`}>{result.data.map((article,index)=><Reveal key={article.url} delay={(index%2)*.06}><ArticleCard article={article}/></Reveal>)}</div>:!loading&&<div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-5"><p className="text-[12px] text-muted">{error?'The Medium feed is temporarily unavailable.':'No public articles are available yet.'}</p><a href={contact.medium} target="_blank" rel="noreferrer noopener" className="text-[10px] text-accent">Open Medium ↗</a></div>}
    {result?.stale&&<p role="status" className="mt-3 text-[9px] text-muted">Showing the most recently available articles.</p>}
  </div></section>
}
