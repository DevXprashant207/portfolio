import { createServer } from 'node:http'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const dist = resolve(root, 'dist')

try {
  const file = await readFile(resolve(root, '.env'), 'utf8')
  for (const line of file.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (!match || process.env[match[1]] !== undefined) continue
    const value = match[2].replace(/^(['"])(.*)\1$/, '$2')
    process.env[match[1]] = value
  }
} catch {
  // Production secrets are normally supplied by the hosting environment.
}

const port = Number(process.env.PORT || process.env.API_PORT || 4179)
const username = process.env.GITHUB_USERNAME || 'DevXprashant207'
const cachePath = process.env.GITHUB_CACHE_FILE
  ? resolve(process.env.GITHUB_CACHE_FILE)
  : process.env.VERCEL
    ? '/tmp/github-public.json'
    : resolve(root, '.cache/github-public.json')
const parsedCacheTtl = Number(process.env.GITHUB_CACHE_TTL_SECONDS || 1800)
const cacheTtl = (Number.isFinite(parsedCacheTtl) ? Math.max(60, parsedCacheTtl) : 1800) * 1000
const requestTimeout = 8_000
const hits = new Map()
let cached = null
let refreshInFlight = null
let writingCache = null

const allowedActivity = new Set(['PushEvent', 'CreateEvent', 'PullRequestEvent', 'IssuesEvent', 'IssueCommentEvent', 'ReleaseEvent', 'WatchEvent', 'ForkEvent'])
const practiceRepositoryNames = new Set(['c-programming', 'dsa-with-cpp', 'calculator', 'chessgame', 'vercel-test'])
const priorityRepositoryNames = new Set(['devflow-ai', 'event-booking-system', 'apstum', 'apstam', 'portfolio_'])

function selectShowcaseRepositories(repositories) {
  const eligible = repositories.filter((repo) => {
    const key = repo.name.toLowerCase()
    return !repo.isFork && !repo.isArchived && key !== username.toLowerCase() && !practiceRepositoryNames.has(key)
  }).sort((a, b) => Date.parse(b.pushedAt || 0) - Date.parse(a.pushedAt || 0))
  const prioritized = eligible.filter((repo) => priorityRepositoryNames.has(repo.name.toLowerCase()))
  const prioritizedNames = new Set(prioritized.map((repo) => repo.name.toLowerCase()))
  return [...prioritized, ...eligible.filter((repo) => !prioritizedNames.has(repo.name.toLowerCase()))]
    .slice(0, 4)
    .sort((a, b) => Date.parse(b.pushedAt || 0) - Date.parse(a.pushedAt || 0))
    .map(({ name, url, description, stargazerCount, pushedAt, primaryLanguage }) => ({
      name,
      url,
      description,
      stars: stargazerCount,
      updatedAt: pushedAt,
      language: primaryLanguage ? { name: primaryLanguage.name, color: primaryLanguage.color } : null,
    }))
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'same-origin',
    'x-frame-options': 'DENY',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
    'cross-origin-opener-policy': 'same-origin',
    ...(process.env.NODE_ENV === 'production' ? { 'strict-transport-security': 'max-age=31536000; includeSubDomains' } : {}),
    ...headers,
  })
  res.end(JSON.stringify(body))
}

async function readDiskCache() {
  if (cached) return cached
  try {
    const parsed = JSON.parse(await readFile(cachePath, 'utf8'))
    if (parsed?.version === 2 && parsed?.data?.username === username && parsed?.data?.contributions?.weeks) cached = parsed.data
  } catch {
    // A missing cache is expected before the first successful API request.
  }
  return cached
}

async function saveCache(data) {
  cached = data
  try {
    await mkdir(resolve(cachePath, '..'), { recursive: true })
    const tempPath = `${cachePath}.${process.pid}.tmp`
    await writeFile(tempPath, JSON.stringify({ version: 2, data }), { mode: 0o600 })
    await rename(tempPath, cachePath)
  } catch {
    // Keep this process's successful response even when durable storage is unavailable.
  }
}

async function githubJson(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(requestTimeout),
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${token}`,
      'x-github-api-version': '2022-11-28',
      'user-agent': 'prashant-portfolio-github-dashboard',
      ...options.headers,
    },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(`GitHub API returned ${response.status}`)
    error.status = response.status
    throw error
  }
  return body
}

async function graphql(token, query, variables) {
  const body = await githubJson('https://api.github.com/graphql', token, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  })
  if (body.errors?.length) throw new Error('GitHub GraphQL request failed')
  return body.data
}

function activityTitle(event) {
  const repo = event.repo?.name
  const name = repo?.startsWith(`${username}/`) ? repo.slice(username.length + 1) : repo
  switch (event.type) {
    case 'PushEvent': return `Pushed code to ${name}`
    case 'CreateEvent': return `Created ${event.payload?.ref_type || 'a ref'} in ${name}`
    case 'PullRequestEvent': return `${event.payload?.action || 'Updated'} a pull request in ${name}`
    case 'IssuesEvent': return `${event.payload?.action || 'Updated'} an issue in ${name}`
    case 'IssueCommentEvent': return `Commented on an issue in ${name}`
    case 'ReleaseEvent': return `Published a release in ${name}`
    case 'WatchEvent': return `Starred ${name}`
    case 'ForkEvent': return `Forked ${name}`
    default: return null
  }
}

async function loadFromGithub() {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('GitHub activity is not configured yet. Add GITHUB_TOKEN to the server environment.')

  const now = new Date()
  const endDate = now.toISOString().slice(0, 10)
  const start = new Date(`${endDate}T00:00:00.000Z`)
  start.setUTCDate(start.getUTCDate() - 364)
  const startDate = start.toISOString().slice(0, 10)
  const from = start.toISOString()
  const userQuery = `query PortfolioActivity($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      followers { totalCount }
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          months { name year firstDay totalWeeks }
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
      repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: UPDATED_AT, direction: DESC }) {
        totalCount
        pageInfo { hasNextPage endCursor }
      nodes { name url description stargazerCount pushedAt isFork isArchived primaryLanguage { name color } }
      }
    }
  }`
  const pageQuery = `query PortfolioRepositories($login: String!, $after: String!) {
    user(login: $login) {
      repositories(first: 100, after: $after, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: UPDATED_AT, direction: DESC }) {
        pageInfo { hasNextPage endCursor }
        nodes { name url description stargazerCount pushedAt isFork isArchived primaryLanguage { name color } }
      }
    }
  }`

  const [data, events] = await Promise.all([
    graphql(token, userQuery, { login: username, from, to: now.toISOString() }),
    githubJson(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=10`, token),
  ])
  if (!data.user) throw new Error('GitHub user was not found')

  const repositories = [...data.user.repositories.nodes]
  let page = data.user.repositories.pageInfo
  while (page.hasNextPage) {
    const next = await graphql(token, pageQuery, { login: username, after: page.endCursor })
    repositories.push(...next.user.repositories.nodes)
    page = next.user.repositories.pageInfo
  }

  const calendar = data.user.contributionsCollection.contributionCalendar
  let annualContributions = 0
  const weeks = calendar.weeks.map((week) => ({
    contributionDays: week.contributionDays.map((day) => {
      if (day.date < startDate || day.date > endDate) return null
      annualContributions += day.contributionCount
      return day
    }),
  }))
  const nowIso = now.toISOString()
  return {
    username,
    updatedAt: nowIso,
    totals: {
      contributions: annualContributions,
      publicRepositories: data.user.repositories.totalCount,
      followers: data.user.followers.totalCount,
      stars: repositories.reduce((sum, repo) => sum + (repo.isFork ? 0 : repo.stargazerCount), 0),
    },
    contributions: { startDate, endDate, weeks },
    recentActivity: events
      .filter((event) => event.public === true && allowedActivity.has(event.type))
      .map((event) => ({ id: event.id, title: activityTitle(event), url: `https://github.com/${event.repo.name}`, createdAt: event.created_at }))
      .filter((event) => event.title)
      .slice(0, 8),
    featuredRepositories: selectShowcaseRepositories(repositories),
  }
}

async function getActivity() {
  const old = await readDiskCache()
  if (old && Date.now() - Date.parse(old.updatedAt) < cacheTtl) return { data: old, stale: false }
  if (!process.env.GITHUB_TOKEN?.trim()) {
    if (old) return { data: old, stale: true }
    return { data: null, stale: false, unconfigured: true }
  }
  if (!refreshInFlight) {
    refreshInFlight = loadFromGithub()
      .then(async (fresh) => {
        await saveCache(fresh)
        return fresh
      })
      .finally(() => { refreshInFlight = null })
  }
  if (old) {
    refreshInFlight.catch(() => {})
    return { data: old, stale: true }
  }
  try {
    return { data: await refreshInFlight, stale: false }
  } catch (error) {
    if (old) return { data: old, stale: true }
    throw error
  }
}

function xmlValue(item, tag) {
  const match = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'))
  if (!match) return ''
  return match[1]
    .replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

async function getWriting() {
  if (writingCache && Date.now() < writingCache.until) return { data: writingCache.data, stale: false }
  try {
    const response = await fetch(`https://medium.com/feed/@${encodeURIComponent(process.env.MEDIUM_USERNAME || 'pt264doc')}`, {
      signal: AbortSignal.timeout(requestTimeout),
      headers: { accept: 'application/rss+xml, application/xml, text/xml', 'user-agent': 'prashant-portfolio-writing-feed' },
    })
    if (!response.ok) throw new Error(`Medium feed returned ${response.status}`)
    const xml = await response.text()
    const items = [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].slice(0, 4).map(([item]) => {
      const title = xmlValue(item, 'title')
      const href = xmlValue(item, 'link')
      let url
      try { url = new URL(href) } catch { return null }
      if (url.hostname !== 'medium.com' && !url.hostname.endsWith('.medium.com')) return null
      const publishedAt = xmlValue(item, 'pubDate')
      const rawExcerpt = xmlValue(item, 'description') || xmlValue(item, 'content:encoded')
      const rawImage = item.match(/<media:thumbnail\b[^>]*\burl=["']([^"']+)/i)?.[1]
        || item.match(/<enclosure\b[^>]*\burl=["']([^"']+)["'][^>]*\btype=["']image\//i)?.[1]
        || item.match(/<img\b[^>]*\bsrc=["'](https?:\/\/[^"']+)/i)?.[1]
        || null
      let coverImage = null
      if (rawImage) {
        try {
          const imageUrl = new URL(rawImage.replace(/&amp;/g, '&'))
          if (imageUrl.protocol === 'https:' && ['cdn-images-1.medium.com', 'miro.medium.com', 'images.unsplash.com'].includes(imageUrl.hostname)) coverImage = imageUrl.href
        } catch { coverImage = null }
      }
      return { title, url: url.href, publishedAt: Number.isNaN(Date.parse(publishedAt)) ? null : new Date(publishedAt).toISOString(), excerpt: rawExcerpt.slice(0, 240), coverImage }
    }).filter((item) => item && item.title)
    writingCache = { data: items, until: Date.now() + cacheTtl }
    return { data: items, stale: false }
  } catch (error) {
    if (writingCache) return { data: writingCache.data, stale: true }
    throw error
  }
}

function limited(req) {
  const forwarded = process.env.VERCEL ? req.headers['x-forwarded-for'] : null
  const key = typeof forwarded === 'string' && forwarded.trim()
    ? forwarded.split(',')[0].trim()
    : req.socket.remoteAddress || 'unknown'
  const now = Date.now()
  if (hits.size > 5000) {
    for (const [address, entry] of hits) {
      if (now - entry.start >= 120_000) hits.delete(address)
    }
  }
  const previous = hits.get(key)
  if (!previous || now - previous.start >= 60_000) {
    hits.set(key, { start: now, count: 1 })
    return false
  }
  previous.count += 1
  return previous.count > 30
}

function contentType(path) {
  return ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8' })[extname(path).toLowerCase()] || 'application/octet-stream'
}

async function serveStatic(req, res, pathname) {
  if (!existsSync(dist)) return send(res, 503, { error: 'Production build is missing. Run npm run build first.' })
  let decoded
  try { decoded = decodeURIComponent(pathname) } catch { return send(res, 400, { error: 'Invalid path' }) }
  const requested = resolve(dist, `.${decoded === '/' ? '/index.html' : decoded}`)
  if (requested !== dist && !requested.startsWith(`${dist}${sep}`)) return send(res, 400, { error: 'Invalid path' })
  let file = requested
  try {
    const info = await readFile(file).catch(async () => {
      if (extname(requested)) throw new Error('Static file not found')
      file = resolve(dist, 'index.html')
      return readFile(file)
    })
    const immutable = file.startsWith(`${resolve(dist, 'assets')}${sep}`)
    res.writeHead(200, {
      'content-type': contentType(file),
      'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-frame-options': 'DENY',
      'permissions-policy': 'camera=(), microphone=(), geolocation=()',
      'cross-origin-opener-policy': 'same-origin',
      ...(process.env.NODE_ENV === 'production' ? { 'strict-transport-security': 'max-age=31536000; includeSubDomains' } : {}),
    })
    res.end(req.method === 'HEAD' ? undefined : info)
  } catch {
    send(res, 404, { error: 'Not found' })
  }
}

export async function handleRequest(req, res) {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  if (url.pathname === '/api/github') {
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' }, { allow: 'GET' })
    if (limited(req)) return send(res, 429, { error: 'Too many requests. Please retry shortly.' }, { 'retry-after': '60' })
    try {
      const result = await getActivity()
      const cacheControl = result.unconfigured
        ? 'no-store'
        : result.stale
          ? 'public, max-age=60, s-maxage=60, stale-if-error=600'
          : 'public, max-age=60, s-maxage=900, stale-while-revalidate=900'
      return send(res, 200, result, { 'cache-control': cacheControl })
    } catch (error) {
      return send(res, 503, { error: error instanceof Error ? error.message : 'GitHub data is temporarily unavailable.' }, { 'retry-after': '60' })
    }
  }
  if (url.pathname === '/api/writing') {
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' }, { allow: 'GET' })
    try {
      const result = await getWriting()
      return send(res, 200, result, { 'cache-control': 'public, max-age=300, s-maxage=1800, stale-while-revalidate=1800' })
    } catch {
      return send(res, 503, { error: 'Medium articles could not be loaded right now.' }, { 'retry-after': '300' })
    }
  }
  if (url.pathname === '/healthz') return send(res, 200, { ok: true })
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed' }, { allow: 'GET, HEAD' })
  return serveStatic(req, res, url.pathname)
}

const server = createServer(handleRequest)

server.requestTimeout = 15_000
server.headersTimeout = 17_000
server.maxHeadersCount = 100
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  server.listen(port, '0.0.0.0', () => {
    process.stdout.write(`Portfolio server listening on :${port}\n`)
  })
}
