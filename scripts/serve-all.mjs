// Serves the hub and every tool from one address, in the same folders as on GitHub Pages, so the
// links between them can be tried before anything is published:  npm run serve-all [port]
// Build each project first (README.md says how); this only serves what is there.
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const next = fileURLToPath(new URL('../..', import.meta.url)), port = Number(process.argv[2] ?? 8090)
const HUB = 'FireB1scuit-s-minihobby-toolbox'
const sites = {
  [HUB]: 'fire-toolbox-hub-project/dist',
  resin_supports_for_fdm_pipeline: 'resin_supports_for_fdm_pipeline/dist',
  'nameplate-forge': 'nameplate-forge/dist',
  'pauldron-forge': 'pauldron-forge/dist',
  'premagnetted-base': 'premagnetted-base/dist',
  Deathwatch_Lettering_Tool: 'Deathwatch_Lettering/src',
  killteam_nemesis_operative_datacard_maker: 'killteam_nemesis_operative_datacard_maker/dist',
  'build-a-tiny-war-doggo': 'build-a-puppy/dist',
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm', '.woff': 'font/woff', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname), [, site, ...rest] = path.split('/')
  const go = (to) => { res.writeHead(302, { location: to }); res.end() }
  if (!site) return go(`/${HUB}/`)
  if (!sites[site]) { res.writeHead(404); return res.end('Not found') }
  if (!path.startsWith(`/${site}/`)) return go(`/${site}/`)
  const home = join(next, sites[site])
  let file = normalize(join(home, ...rest))
  if (file !== home && !file.startsWith(home + sep)) { res.writeHead(403); return res.end() }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) { res.writeHead(404); return res.end(existsSync(home) ? 'Not found' : `Not built yet: ${sites[site]}`) }
  res.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' })
  createReadStream(file).pipe(res)
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/${HUB}/`))
