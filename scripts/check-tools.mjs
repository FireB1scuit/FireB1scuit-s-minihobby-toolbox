// Is every tool in kit/src/tools.json in all the places it has to be?  npm run check
// Exits with 1 when something is missing. An old kit copy in a tool is only a note.
// The menus of the tools themselves follow public/toolbox.json, which npm run kit makes from tools.json.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url)), read = (f) => readFileSync(join(root, f), 'utf8')
const { tools } = JSON.parse(read('kit/src/tools.json')), ids = tools.map((t) => t.id)
const page = read('index.html'), scene = read('src/scene.ts'), kit = read('scripts/build-kit.mjs'), serve = read('scripts/serve-all.mjs'), readme = read('README.md')
const wrong = [], need = (ok, text) => ok || wrong.push(text)
const every = (text, re) => [...text.matchAll(re)].map((m) => m[1])

for (const { id, path, name, line, ad } of tools) {
  const say = (text) => `${id}: ${text}`
  need(name && line && ad, say('needs a name, a line and an ad in kit/src/tools.json'))
  need(existsSync(join(root, `kit/logos/${id}.svg`)), say(`no logo in kit/logos/${id}.svg (draw it in scripts/make-logos.mjs)`))
  need(page.split(`href="../${path}/"`).length === 4, say('index.html needs three links to it: the tag, the chapter button and the shelf'))
  need(scene.includes(`this.add('${id}'`), say('nothing stands on the bench for it: load() in src/scene.ts'))
  need(every(scene, new RegExp(`\\b(${id}): \\[`, 'g')).length === 2, say('needs a wide and a portrait spot: arrange() in src/scene.ts'))
  need(kit.includes(`id: '${id}'`), say('no home in scripts/build-kit.mjs'))
  need(new RegExp(`^  '?${path}'?: '`, 'm').test(serve), say('not in sites in scripts/serve-all.mjs'))
  need(readme.includes(`| \`${path}\` |`), say('not in the table in README.md'))
}
// everything is matched by its place in the row, so the order has to be the same everywhere
const order = (what, found) => need(found.join() === ids.join(), `${what} has [${found.join(', ')}], tools.json has [${ids.join(', ')}]`)
order('the rack in index.html', every(page, /<a href="#\w+" data-tool="(\w+)" aria-label/g))
order('the tags in index.html', every(page, /class="tag" data-tool="(\w+)"/g))
order('the chapters in index.html', every(page, /class="chapter" id="(\w+)"/g))
order('the shelf in index.html', every(page.slice(page.indexOf('class="shelf"')), /<toolbox-logo tool="(\w+)"/g))
order('ORDER in src/scene.ts', every(/ORDER = \[(.*?)\]/.exec(scene)[1], /'(\w+)'/g))
const count = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][ids.length] ?? String(ids.length)
for (const said of every(page, /content="(\w+) free tools/g)) need(said.toLowerCase() === count, `index.html says "${said} free tools", there are ${count}`)

if (existsSync(join(root, 'kit/dist/toolbox.js'))) for (const dir of every(kit, /dir: '([^']+)'/g)) {
  const to = join(root, '..', dir)
  if (!existsSync(join(root, '..', dir.split('/')[0]))) continue
  const old = !existsSync(to) || readdirSync(join(root, 'kit/dist')).some((f) => /\.(js|css)$/.test(f) && existsSync(join(to, f)) && readFileSync(join(to, f), 'utf8').replace(/\r/g, '') !== read(`kit/dist/${f}`).replace(/\r/g, ''))
  const js = join(to, 'toolbox.js')
  if (existsSync(js) && !readFileSync(js, 'utf8').includes('toolbox.json')) console.log(`note: ${dir} has a fixed list of tools and won't see new ones: npm run sync, then publish it once`)
  else if (old) console.log(`note: ${dir} has an older kit than kit/dist (npm run sync -- ID); its menu still follows the hub's list`)
}
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1) }
console.log(`${ids.length} tools, all in place`)
