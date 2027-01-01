import '../kit/dist/theme.css'
import './style.css'
import '../kit/dist/toolbox.js'
import type { Bench as BenchType, Tool } from './scene'

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!, all = <T extends Element>(q: string) => [...document.querySelectorAll<T>(q)]
const page = document.documentElement, canvas = $<HTMLCanvasElement>('#bench'), tags = all<HTMLAnchorElement>('.tag'), rack = all<HTMLAnchorElement>('.rack a')
const stops = [$<HTMLElement>('.hero'), ...all<HTMLElement>('.chapter'), $<HTMLElement>('.rest')], words = all<HTMLElement>('.words')
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
let bench: BenchType | null = null

/** Which stop the page is at, in between counted in parts: 0 the bench, then the tools, and last the list. */
function where() {
  const h = innerHeight, y = scrollY, mid = stops.map((s, i) => (i === stops.length - 1 ? s.offsetTop - h * 0.35 : s.offsetTop + (s.offsetHeight - h) / 2))
  if (y <= mid[0]) return 0
  for (let i = 1; i < mid.length; i++) if (y < mid[i]) return i - 1 + (y - mid[i - 1]) / (mid[i] - mid[i - 1])
  return mid.length - 1
}

function scrolled() {
  const at = where(), n = Math.round(at)
  words.forEach((w, i) => { const near = Math.max(0, Math.min(1, 1.75 - Math.abs(at - i - 1) * 3.6)); w.style.opacity = String(near); w.parentElement!.style.setProperty('--near', String(near)); w.style.visibility = near ? '' : 'hidden' })
  page.classList.toggle('touring', at > 0.45 && at < stops.length - 1.25)
  page.classList.toggle('home', at < 0.4)
  rack.forEach((a, i) => (i === n - 1 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
  if (bench) { bench.at = at; bench.visible = $('.rest').getBoundingClientRect().top > 0 }
}

async function start() {
  const { Bench } = await import('./scene') // the page can be read before the 3D is here
  await document.fonts.load('600 20px Barlow').catch(() => {})
  bench = new Bench(canvas, calm, (place, stop) => {
    if (stop > 0.6) return
    for (const t of tags) { const p = place(t.dataset.tool as Tool); t.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translateX(-50%)` }
  })
  await bench.load(import.meta.env.BASE_URL)
  scrolled()
  page.classList.add('ready')
  setTimeout(() => { bench!.ignite(); page.classList.add('lit') }, calm ? 0 : 350)
  if (import.meta.env.DEV || location.hash === '#bench') Object.assign(window, { bench })

  // the things on the bench can be picked up too
  const loose = (e: Event) => !(e.target as Element).closest('a, button, toolbox-button, .words')
  const link = (t: Tool) => tags.find((x) => x.dataset.tool === t)!
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !bench) return
    const over = page.classList.contains('home') && loose(e) ? bench.pick(e.clientX, e.clientY) : null
    page.style.cursor = over ? 'pointer' : ''
    const tag = (e.target as Element).closest<HTMLElement>('.tag')
    const lift = over && over !== 'cookie' ? over : ((tag?.dataset.tool as Tool | undefined) ?? null)
    if (lift !== bench.hover) { bench.hover = lift; for (const t of tags) t.classList.toggle('on', t.dataset.tool === lift) }
  }, { passive: true })
  addEventListener('click', (e) => {
    if (!bench || !page.classList.contains('home') || !loose(e)) return
    const over = bench.pick(e.clientX, e.clientY)
    if (over === 'cookie') bench.poke()
    else if (over) link(over).click()
  })
  for (const t of tags) { t.addEventListener('focus', () => (bench!.hover = t.dataset.tool as Tool)); t.addEventListener('blur', () => (bench!.hover = null)) }
}

addEventListener('scroll', scrolled, { passive: true })
addEventListener('resize', scrolled)
scrolled()
// without 3D graphics the page is simply a page, with everything still on it
start().catch((e) => { console.warn('The 3D bench could not start:', e); bench = null; page.classList.add('flat') })
