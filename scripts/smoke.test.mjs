import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer as createViteServer } from 'vite'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

async function unusedPort() {
  const listener = createServer()
  listener.listen(0, '127.0.0.1')
  await once(listener, 'listening')
  const { port } = listener.address()
  await new Promise((resolve) => listener.close(resolve))
  return port
}

test('portfolio sections, internal links, and resume actions render consistently', async (t) => {
  const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
  t.after(() => vite.close())
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const markup = renderToStaticMarkup(createElement(App))
  const ids = new Set([...markup.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id))
  const anchors = [...markup.matchAll(/\bhref="#([^"]+)"/g)].map(([, id]) => id)

  for (const target of anchors) assert.ok(ids.has(target), `internal link #${target} should point to a rendered section`)
  for (const target of ['main', 'top', 'experience', 'projects', 'writing', 'about', 'contact']) assert.ok(ids.has(target), `expected section #${target}`)
  assert.match(markup, /View resume/)
  assert.match(markup, /Download PDF/)
  assert.doesNotMatch(markup, /resume-pending|Resume · pending|Resume placeholder/)
  assert.doesNotMatch(markup, /What clients say|Testimonials/)
})

test('production server serves the site, resume, health check, and safe GitHub fallback', async (t) => {
  const port = await unusedPort()
  const cacheFile = join(tmpdir(), `portfolio-smoke-${process.pid}-${Date.now()}.json`)
  const child = spawn(process.execPath, ['server/github-site.mjs'], {
    env: { ...process.env, PORT: String(port), GITHUB_TOKEN: '', GITHUB_CACHE_FILE: cacheFile, NODE_ENV: 'production' },
    stdio: 'ignore',
  })
  t.after(() => child.kill('SIGTERM'))

  const base = `http://127.0.0.1:${port}`
  let ready = false
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Portfolio server exited with ${child.exitCode}`)
    try {
      const response = await fetch(`${base}/healthz`)
      if (response.ok) { ready = true; break }
    } catch { /* wait for listener */ }
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  assert.equal(ready, true, 'server should start within five seconds')

  const health = await fetch(`${base}/healthz`)
  assert.equal(health.status, 200)
  assert.equal((await health.json()).ok, true)

  const homepage = await fetch(base)
  assert.equal(homepage.status, 200)
  assert.match(homepage.headers.get('content-type'), /text\/html/)
  assert.equal(homepage.headers.get('x-frame-options'), 'DENY')
  const html = await homepage.text()
  const jsPath = html.match(/src="([^"]+\.js)"/)?.[1]
  assert.ok(jsPath, 'production HTML should reference a built JavaScript asset')

  const javascript = await (await fetch(new URL(jsPath, base))).text()
  const resumePath = javascript.match(/(?:\/assets\/)?resume-[\w-]+\.pdf/)?.[0]
  assert.ok(resumePath, 'built JavaScript should reference the bundled resume PDF')
  const resume = await fetch(new URL(resumePath.startsWith('/') ? resumePath : `/${resumePath}`, base))
  assert.equal(resume.status, 200)
  assert.match(resume.headers.get('content-type'), /application\/pdf/)
  assert.equal((await resume.arrayBuffer()).byteLength > 1000, true)

  const github = await fetch(`${base}/api/github`)
  assert.equal(github.status, 200)
  assert.equal((await github.json()).unconfigured, true)

  process.env.GITHUB_TOKEN = ''
  process.env.GITHUB_CACHE_FILE = cacheFile
  const { default: vercelGithub } = await import('../api/github.mjs')
  let functionStatus = 0
  let functionBody = ''
  const functionResponse = {
    writeHead(status) { functionStatus = status },
    end(body = '') { functionBody = body },
  }
  await vercelGithub({ url: '/api/github', method: 'GET', headers: { host: 'localhost' }, socket: { remoteAddress: '127.0.0.1' } }, functionResponse)
  assert.equal(functionStatus, 200)
  assert.equal(JSON.parse(functionBody).unconfigured, true)

  await writeFile(cacheFile, JSON.stringify({ version: 2, data: {
    username: 'DevXprashant207',
    updatedAt: '2000-01-01T00:00:00.000Z',
    totals: { contributions: 0, publicRepositories: 0, followers: 0, stars: 0 },
    contributions: { months: [], weeks: [] },
    recentActivity: [],
    featuredRepositories: [],
  } }))
  const staleGithub = await fetch(`${base}/api/github`)
  assert.equal(staleGithub.status, 200)
  const staleBody = await staleGithub.json()
  assert.equal(staleBody.stale, true)
  assert.equal(staleBody.data.username, 'DevXprashant207')

  const missingAsset = await fetch(`${base}/assets/does-not-exist.js`)
  assert.equal(missingAsset.status, 404)
  const head = await fetch(base, { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal((await head.text()).length, 0)
})
