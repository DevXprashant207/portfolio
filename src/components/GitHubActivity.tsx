import { useEffect, useRef, useState } from 'react'
import Reveal from './Reveal'

type Day = { date: string; contributionCount: number; contributionLevel: string }
type Repo = { name: string; url: string; description: string | null; stars: number; updatedAt: string; language: { name: string; color: string } | null }
type Activity = { id: string; title: string; url: string; createdAt: string }
type Data = {
  username: string
  updatedAt: string
  totals: { contributions: number; publicRepositories: number; followers: number; stars: number }
  contributions: { startDate: string; endDate: string; weeks: { contributionDays: (Day | null)[] }[] }
  recentActivity: Activity[]
  featuredRepositories: Repo[]
}
type Result = { data: Data | null; stale: boolean; unconfigured?: boolean }

const levels: Record<string, string> = {
  NONE: 'bg-line',
  FIRST_QUARTILE: 'bg-contribution-1',
  SECOND_QUARTILE: 'bg-contribution-2',
  THIRD_QUARTILE: 'bg-contribution-3',
  FOURTH_QUARTILE: 'bg-contribution-4',
}

function prettyDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function relativeDate(value: string) {
  const elapsedDays = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 86_400_000))
  if (!Number.isFinite(elapsedDays)) return 'Date unavailable'
  if (elapsedDays === 0) return 'today'
  if (elapsedDays === 1) return '1 day ago'
  if (elapsedDays < 30) return `${elapsedDays} days ago`
  const months = Math.floor(elapsedDays / 30)
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`
  const years = Math.floor(months / 12)
  return `${years} ${years === 1 ? 'year' : 'years'} ago`
}

const languageIcons: Record<string, string> = {
  'C++': 'cplusplus',
  Go: 'go',
  JavaScript: 'javascript',
  Python: 'python',
  TypeScript: 'typescript',
}
const activityStorageKey = 'github-activity-cache-v2'

export function RepositoryShowcase({ repositories }: { repositories: Repo[] }) {
  if (!repositories.length) return null
  return <div className="mt-5">
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <h3 className="eyebrow">Currently Building</h3>
      <span className="num text-[9px] text-muted">PUBLIC PROJECTS · RECENTLY ACTIVE</span>
    </div>
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {repositories.map((repo, index) => {
        const icon = repo.language ? languageIcons[repo.language.name] : undefined
        return <a key={repo.url} href={repo.url} target="_blank" rel="noreferrer noopener" className="group relative flex min-h-[148px] flex-col border border-line bg-black/[0.08] p-3.5 transition-[border-color,background-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-accent/70 hover:bg-accent/[0.035] hover:shadow-[0_10px_32px_-20px_var(--color-accent)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent motion-reduce:transform-none motion-reduce:transition-none">
          <span className="mb-3 flex items-center justify-between">
            <span className="num text-[9px] tracking-[0.1em] text-muted">0{index + 1} / REPOSITORY</span>
            <span aria-hidden="true" className="text-[12px] text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent motion-reduce:transition-none">↗</span>
          </span>
          <span className="block truncate font-display text-[13px] tracking-[-0.02em] text-bone transition-colors group-hover:text-accent">{repo.name}</span>
          <span className="mt-1.5 line-clamp-2 min-h-8 text-[10px] leading-relaxed text-muted">{repo.description || 'Public repository by DevXprashant207.'}</span>
          <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line/70 pt-2.5 text-[9px] text-muted">
            {repo.language && <span className="inline-flex items-center gap-1.5" title={`Primary language: ${repo.language.name}`}>
              {icon ? <svg aria-hidden="true" className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" style={{ color: repo.language.color || 'currentColor' }}><use href={`/tech/sprite.svg#${icon}`} /></svg> : <span aria-hidden="true" className="flex h-3 w-3 items-center justify-center rounded-full text-[6px] font-bold text-black" style={{ backgroundColor: repo.language.color || '#c6a15b' }}>{repo.language.name.slice(0, 1)}</span>}
              <span>{repo.language.name}</span>
            </span>}
            <span className="num" aria-label={`${repo.stars} stars`}>★ {repo.stars}</span>
            <time className="ml-auto num" dateTime={repo.updatedAt} title={prettyDate(repo.updatedAt)}>Pushed {relativeDate(repo.updatedAt)}</time>
          </span>
          <span className="sr-only">Open {repo.name} on GitHub</span>
        </a>
      })}
    </div>
  </div>
}

function Heatmap({ weeks, startDate, endDate }: { weeks: Data['contributions']['weeks']; startDate: string; endDate: string }) {
  const cells = useRef<HTMLButtonElement[]>([])
  const firstDayIndex = weeks.flatMap((week) => week.contributionDays).findIndex(Boolean)
  const monthLabels = weeks.flatMap((week, weekIndex) => {
    const first = week.contributionDays.find((day) => day !== null)
    if (!first || first.date.slice(8, 10) !== '01' && weekIndex !== 0) return []
    return [{ weekIndex, label: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(`${first.date}T12:00:00`)) }]
  })
  const onCellKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const change = event.key === 'ArrowRight' ? 7 : event.key === 'ArrowLeft' ? -7 : event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (!change) return
    let next = index + change
    if (next < 0 || next >= weeks.length * 7) return
    event.preventDefault()
    while (next >= 0 && next < weeks.length * 7 && !cells.current[next]) next += Math.sign(change)
    cells.current[next]?.focus()
  }

  return <div className="overflow-x-auto pb-2" aria-label={`GitHub contributions from ${startDate} through ${endDate}`}>
    <div className="min-w-[620px]">
    <div aria-hidden="true" className="relative mb-1 h-4 text-[9px] text-muted">{monthLabels.map(({ weekIndex, label }) => <span key={`${weekIndex}-${label}`} className="absolute top-0" style={{ left: `${weekIndex * 14}px` }}>{label}</span>)}</div>
    <div role="grid" aria-label={`GitHub contribution calendar, 365 days from ${startDate} through ${endDate}`} className="flex gap-[3px]">
      {weeks.map((week, weekIndex) => <div key={weekIndex} role="row" className="flex flex-col gap-[3px]">{week.contributionDays.map((day, dayIndex) => {
        const index = weekIndex * 7 + dayIndex
        if (!day) return <span key={`empty-${weekIndex}-${dayIndex}`} aria-hidden="true" className="h-[11px] w-[11px]" />
        const label = `${day.contributionCount} ${day.contributionCount === 1 ? 'contribution' : 'contributions'} on ${new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(new Date(`${day.date}T12:00:00`))}`
        return <button key={day.date} ref={(element) => { if (element) cells.current[index] = element }} type="button" role="gridcell" tabIndex={index === firstDayIndex ? 0 : -1} onKeyDown={(event) => onCellKeyDown(event, index)} aria-label={label} title={label} className={`h-[11px] w-[11px] rounded-[2px] outline-offset-2 focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent ${levels[day.contributionLevel] || levels.NONE}`} />
      })}</div>)}
    </div>
    </div>
  </div>
}

function Skeleton() {
  return <div role="status" aria-label="Loading GitHub activity" className="animate-pulse">
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-[76px] border border-line bg-white/[0.02]" />)}</div>
    <div className="mt-4 h-[112px] border border-line bg-white/[0.02]" />
  </div>
}

export default function GitHubActivity() {
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [unconfigured, setUnconfigured] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let cached: Result | null = null
    try { cached = JSON.parse(localStorage.getItem(activityStorageKey) || 'null') as Result | null } catch { cached = null }
    if (cached?.data?.contributions?.weeks) {
      setResult({ ...cached, stale: true })
      setLoading(false)
    }
    const timeout = window.setTimeout(() => controller.abort(), 10_000)
    fetch('/api/github', { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json()
        if (!response.ok) throw new Error(body.error || 'GitHub data is unavailable.')
        return body as Result
      })
      .then((fresh) => {
        if (fresh.data?.contributions?.weeks) {
          setResult(fresh)
          try { localStorage.setItem(activityStorageKey, JSON.stringify(fresh)) } catch { /* storage may be disabled */ }
          return
        }
        let fallback: Result | null = null
        try { fallback = JSON.parse(localStorage.getItem(activityStorageKey) || 'null') as Result | null } catch { fallback = null }
        if (fallback?.data?.contributions?.weeks) setResult({ ...fallback, stale: true })
        else setUnconfigured(Boolean(fresh.unconfigured))
      })
      .catch((reason: unknown) => {
        let fallback: Result | null = null
        try { fallback = JSON.parse(localStorage.getItem(activityStorageKey) || 'null') as Result | null } catch { fallback = null }
        if (fallback?.data?.contributions?.weeks) setResult({ ...fallback, stale: true })
        else setError(reason instanceof Error && reason.name === 'AbortError' ? 'GitHub activity request timed out. Please try again later.' : reason instanceof Error ? reason.message : 'GitHub activity is temporarily unavailable.')
      })
      .finally(() => { window.clearTimeout(timeout); setLoading(false) })
    return () => { window.clearTimeout(timeout); controller.abort() }
  }, [])

  return <section aria-labelledby="github-title" className="border-y border-line bg-white/[0.012] py-8 md:py-9">
    <div className="shell">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Live public activity</p><h2 id="github-title" className="mt-1 font-display text-xl tracking-[-0.03em]">GitHub <a href="https://github.com/DevXprashant207" target="_blank" rel="noreferrer noopener" className="text-accent">@DevXprashant207 ↗</a></h2></div>
        {result?.data && <p className="num text-[10px] text-muted">{result.stale ? 'LAST SUCCESS · ' : 'UPDATED · '}{prettyDate(result.data.updatedAt)}</p>}
      </div>
      {loading && <Skeleton />}
      {!loading && error && <div role="status" className="border border-line px-4 py-4 text-[13px] text-muted"><span className="text-bone">GitHub activity unavailable.</span> {error}</div>}
      {!loading && !error && unconfigured && <div role="status" className="border border-line px-4 py-4 text-[13px] leading-relaxed text-muted"><span className="text-bone">Live activity is temporarily unavailable.</span> Public repositories and profile details are still available on <a href="https://github.com/DevXprashant207" target="_blank" rel="noreferrer noopener" className="text-accent underline underline-offset-4">GitHub ↗</a>.</div>}
      {!loading && result?.data && <>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Contributions · 365 days', result.data.totals.contributions.toLocaleString()],
            ['Public repositories', result.data.totals.publicRepositories.toLocaleString()],
            ['Followers', result.data.totals.followers.toLocaleString()],
            ['Public repository stars', result.data.totals.stars.toLocaleString()],
          ].map(([label, value]) => <div key={label} className="border border-line px-3 py-3"><p className="num text-[10px] leading-relaxed text-muted">{label}</p><p className="mt-1 font-display text-xl tracking-tight">{value}</p></div>)}
        </div>
        {result.stale && <p role="status" className="mt-3 text-[11px] text-muted">Showing the last successfully cached public GitHub data while a fresh update is unavailable.</p>}
        <Reveal className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(240px,0.8fr)]">
          <div className="border border-line p-3 sm:p-4"><div className="mb-3 flex justify-between"><h3 className="eyebrow">Contribution calendar</h3><span className="num text-[10px] text-muted">LAST 365 DAYS</span></div><Heatmap weeks={result.data.contributions.weeks} startDate={result.data.contributions.startDate} endDate={result.data.contributions.endDate} /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-[10px] text-muted">Focus a day and use arrow keys to inspect counts.</span><div className="flex items-center gap-1.5" aria-label="Contribution intensity: less to more"><span className="mr-1 text-[10px] text-muted">Less</span>{['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'].map((level) => <span key={level} aria-hidden="true" className={`h-2.5 w-2.5 rounded-[2px] ${levels[level]}`} />)}<span className="ml-1 text-[10px] text-muted">More</span></div></div></div>
          <div className="border border-line p-3 sm:p-4"><div className="mb-2 flex items-baseline justify-between"><h3 className="eyebrow">Recent public activity</h3><a href="https://github.com/DevXprashant207" target="_blank" rel="noreferrer noopener" className="text-[10px] text-accent">GitHub ↗</a></div>{result.data.recentActivity.length ? <ul>{result.data.recentActivity.slice(0, 4).map((item) => <li key={item.id} className="border-t border-line py-2.5"><a href={item.url} target="_blank" rel="noreferrer noopener" className="block text-[12px] text-bone hover:text-accent">{item.title}</a><time dateTime={item.createdAt} className="num mt-1 block text-[9px] text-muted">{prettyDate(item.createdAt)}</time></li>)}</ul> : <p className="border-t border-line pt-3 text-[12px] text-muted">No recent public events returned by GitHub.</p>}</div>
        </Reveal>
        <RepositoryShowcase repositories={result.data.featuredRepositories} />
      </>}
    </div>
  </section>
}
