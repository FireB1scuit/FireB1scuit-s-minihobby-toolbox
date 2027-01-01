// The live list of tools: what the hub publishes and how the kit picks it up.  npm test
// Runs on kit/dist (npm run kit makes it) with the few browser parts the kit needs faked.
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
execFileSync(process.execPath, ['scripts/build-kit.mjs'], { cwd: root })
const published = JSON.parse(readFileSync(new URL('../public/toolbox.json', import.meta.url), 'utf8'))
const source = JSON.parse(readFileSync(new URL('../kit/src/tools.json', import.meta.url), 'utf8'))

const store = new Map()
let served, asked
globalThis.HTMLElement = class {}
globalThis.customElements = { get: () => undefined, define() {} }
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) }
globalThis.fetch = async (url) => {
  asked.push(String(url))
  if (served instanceof Error) throw served
  return { ok: served !== undefined, json: async () => structuredClone(served) }
}
let n = 0
const fresh = () => import(`../kit/dist/toolbox.js?${n++}`) // a new page, with nothing fetched yet

beforeEach(() => { store.clear(); served = undefined; asked = [] })

const withNew = () => ({ ...published, tools: [...published.tools, { id: 'dice', path: 'dice-forge', name: 'Dice Generator', line: 'Dice with your chapter on them', ad: 'Roll with style.' }], logos: { ...published.logos, dice: '<svg viewBox="0 0 1 1"></svg>' } })

test('the hub publishes every tool in tools.json, with a logo for each', () => {
  assert.equal(published.version, 1)
  assert.deepEqual(published.hub, source.hub)
  assert.deepEqual(published.tools, source.tools)
  for (const { id } of [{ id: 'hub' }, ...source.tools]) assert.match(published.logos[id], /^<svg /)
})

test('what the hub publishes passes the check every tool does', async () => {
  const { readList } = await fresh()
  assert.deepEqual(readList(published)?.tools, source.tools)
})

test('a broken list, or one with links off to elsewhere, is turned down', async () => {
  const { readList } = await fresh()
  const tool = published.tools[0]
  for (const bad of [null, {}, 'nonsense', { ...published, version: 2 }, { ...published, tools: [] },
    { ...published, tools: [{ ...tool, path: '../../evil"onclick="x' }] },
    { ...published, tools: [{ ...tool, id: 'Bad Id' }] },
    { ...published, tools: [{ ...tool, ad: 42 }] },
    { ...published, hub: { ...published.hub, path: 'https://elsewhere.example' } },
    { ...published, logos: { dice: '<img src=x onerror=alert(1)>' } }]) assert.equal(readList(bad), null, JSON.stringify(bad)?.slice(0, 80))
})

test('a tool fetches the list from the hub next door and shows a new tool', async () => {
  const kit = await fresh()
  served = withNew()
  assert.equal(kit.TOOLBOX.tools.length, source.tools.length)
  assert.equal(await kit.refresh(), true)
  assert.deepEqual(asked, [`../${source.hub.path}/toolbox.json`])
  assert.equal(kit.TOOLBOX.tools.at(-1).id, 'dice')
  // and keeps it, so the next page has it before it asks again
  const next = await fresh()
  served = new Error('offline')
  next.refresh()
  assert.equal(next.TOOLBOX.tools.at(-1).id, 'dice')
  assert.equal(await next.refresh(), false)
  assert.equal(next.TOOLBOX.tools.at(-1).id, 'dice')
})

test('it asks only once per page', async () => {
  const kit = await fresh()
  served = published
  await Promise.all([kit.refresh(), kit.refresh(), kit.refresh()])
  assert.equal(asked.length, 1)
})

test('offline, on localhost or with a broken list, the baked-in list stays', async () => {
  for (const answer of [new Error('offline'), undefined, { version: 1, tools: 'broken' }]) {
    const kit = await fresh()
    served = answer
    assert.equal(await kit.refresh(), false)
    assert.deepEqual(kit.TOOLBOX.tools, source.tools)
  }
  assert.equal(store.size, 0)
})

test('the same list as baked in changes nothing', async () => {
  const kit = await fresh()
  served = published
  assert.equal(await kit.refresh(), false)
})
