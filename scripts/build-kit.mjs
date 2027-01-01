// Builds kit/dist from kit/src and the logos, and public/toolbox.json: the list of tools the hub
// publishes, which every tool fetches for its menu and banner. With --sync, also copies the kit into
// the tools next door.
//   npm run kit             build only
//   npm run sync            build and copy into every tool
//   npm run sync -- ID ...  build and copy into these tools only (a new one, say)
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url)), kit = join(root, 'kit'), dist = join(kit, 'dist')
const read = (...p) => readFileSync(join(kit, ...p), 'utf8')
const data = JSON.parse(read('src', 'tools.json'))
const logos = Object.fromEntries(readdirSync(join(kit, 'logos')).filter((f) => f.endsWith('.svg')).map((f) => [f.slice(0, -4), read('logos', f).replace('<svg ', '<svg aria-hidden="true" ')]))

rmSync(dist, { recursive: true, force: true })
mkdirSync(join(dist, 'fonts'), { recursive: true })
// the live list: the hub's page publishes it, so a new tool reaches every menu without their copies changing
writeFileSync(join(root, 'public', 'toolbox.json'), JSON.stringify({ version: 1, ...data, logos }))
writeFileSync(join(dist, 'toolbox.js'), read('src', 'toolbox.js').replace('/*DATA*/ {}', () => JSON.stringify(data)).replace('/*LOGOS*/ {}', () => JSON.stringify(logos)))
for (const f of ['toolbox.d.ts', 'toolbox-react.d.ts', 'fonts.css', 'theme.css']) cpSync(join(kit, 'src', f), join(dist, f))
for (const w of [400, 500, 600, 700]) cpSync(join(root, `node_modules/@fontsource/barlow/files/barlow-latin-${w}-normal.woff2`), join(dist, 'fonts', `barlow-latin-${w}-normal.woff2`))
cpSync(join(root, 'node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2'), join(dist, 'fonts/dela-gothic-one-latin-400-normal.woff2'))
for (const [f, n] of [['barlow', 'barlow'], ['dela-gothic-one', 'dela-gothic-one']]) cpSync(join(root, `node_modules/@fontsource/${f}/LICENSE`), join(dist, 'fonts', `LICENSE-${n}.txt`))

// where each tool keeps its copy, which files it needs, and where its logo doubles as the tab icon
const ALL = ['toolbox.js', 'theme.css', 'fonts.css', 'fonts']
const homes = [
  { id: 'supports', dir: 'resin_supports_for_fdm_pipeline/src/rsupport/web/static/toolbox', files: ALL, icon: ['supports', 'resin_supports_for_fdm_pipeline/src/rsupport/web/static/toolbox/favicon.svg'] },
  { id: 'nameplate', dir: 'nameplate-forge/src/toolbox', files: [...ALL, 'toolbox.d.ts', 'toolbox-react.d.ts'], icon: ['nameplate', 'nameplate-forge/public/favicon.svg'] },
  { id: 'pauldron', dir: 'pauldron-forge/src/toolbox', files: [...ALL, 'toolbox.d.ts', 'toolbox-react.d.ts'], icon: ['pauldron', 'pauldron-forge/public/favicon.svg'] },
  { id: 'magnets', dir: 'premagnetted-base/src/toolbox', files: [...ALL, 'toolbox.d.ts', 'toolbox-react.d.ts'], icon: ['magnets', 'premagnetted-base/public/favicon.svg'] },
  { id: 'lettering', dir: 'Deathwatch_Lettering/src/toolbox', files: ALL, icon: ['lettering', 'Deathwatch_Lettering/src/toolbox/favicon.svg'] },
  { id: 'doggo', dir: 'build-a-puppy/src/toolbox', files: ALL, icon: ['doggo', 'build-a-puppy/public/favicon.svg'] },
  // only gets the hub button; its own look stays as it is
  { id: 'cards', dir: 'killteam_nemesis_operative_datacard_maker/src/toolbox', files: ['toolbox.js', 'fonts.css', 'fonts', 'toolbox.d.ts', 'toolbox-react.d.ts'] },
]
const args = process.argv.slice(2), only = args.filter((a) => !a.startsWith('--'))
for (const id of only) if (!homes.some((h) => h.id === id)) { console.error(`${id} has no home in scripts/build-kit.mjs`); process.exit(1) }
if (args.includes('--sync')) {
  for (const { id, dir, files, icon } of homes) {
    if (only.length && !only.includes(id)) continue
    const to = join(root, '..', dir)
    if (!existsSync(join(root, '..', dir.split('/')[0]))) { console.log(`skipped ${dir}: that project is not next to this one`); continue }
    mkdirSync(to, { recursive: true })
    for (const f of files) cpSync(join(dist, f), join(to, f), { recursive: true })
    if (icon) cpSync(join(kit, 'logos', `${icon[0]}.svg`), join(root, '..', icon[1]))
    console.log(`copied to ${dir}`)
  }
} else console.log('built kit/dist')
