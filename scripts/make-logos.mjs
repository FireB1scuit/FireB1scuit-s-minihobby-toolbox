// Draws every logo: node scripts/make-logos.mjs
// One rule, taken from the profile picture: the thing the tool makes, on fire like the cookie.
import { readFileSync, writeFileSync } from 'node:fs'

const kit = new URL('../kit/', import.meta.url)
const NIGHT = '#0a1428'
/** Two flames, a big one and a lighter one inside it, behind whatever is drawn on top. */
const flame = (id, { flip = false, y = 0 } = {}) => `
<defs><linearGradient id="${id}-a" x1="0" y1="1" x2="0" y2="0"><stop offset=".15" stop-color="#ffb04a"/><stop offset=".6" stop-color="#ff7a22"/><stop offset="1" stop-color="#dd3f16"/></linearGradient>
<linearGradient id="${id}-b" x1="0" y1="1" x2="0" y2="0"><stop offset=".2" stop-color="#fff0c4"/><stop offset="1" stop-color="#ffb13d"/></linearGradient></defs>
<g transform="translate(32 ${50 + y * 0.5}) scale(${flip ? -0.96 : 0.96} .92) translate(-32 -50)">
<path fill="url(#${id}-a)" d="M9 50C3 38 8 29 13 23c2-3 2-7 1-11 6 3 9 7 10 12C27 18 32 12 30 1c10 6 15 14 14 24 3-2 4-6 4-10 8 8 12 21 7 35z"/>
<path fill="url(#${id}-b)" d="M17 50c-3-8 0-13 4-17 2 3 3 5 3 8 4-5 8-10 7-18 8 6 11 12 10 19 2-1 4-3 4-6 4 5 4 10 2 14z"/></g>`
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body.replace(/\n\s*/g, '')}</svg>`
/** Everything in front of the fire gets the same dark edge, so it reads at 20 px on any background. */
const front = (body, w = 5) => `<g stroke="${NIGHT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${body}</g>${body}`

const logos = {
  // a little model held up on thin struts
  supports: flame('su', { y: -4 }) + `
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="${NIGHT}" stroke-width="8" d="M19 34 11 57M32 34v23M45 34l8 23M15 47h34"/><path stroke="#c3d2f2" stroke-width="3.600" d="M19 34 11 57M32 34v23M45 34l8 23M15 47h34"/></g>` + front(`
    <path fill="#f6dcc0" d="M19 13h26l6 9-7 13H20l-7-13z"/><path fill="#c3d2f2" d="M5 56h54v5H5z"/>`) + `
    <path fill="#d39a6c" d="M20 35l-7-13h38l-7 13z"/><path fill="${NIGHT}" d="M21 18h8v6h-8zM35 18h8v6h-8z"/>`,
  // the front of a round base, with a plate on it
  nameplate: flame('np', { y: -5 }) + front(`
    <path fill="#7a4a30" d="M6 37c0-6 11-10 26-10s26 4 26 10v9c0 7-11 12-26 12S6 53 6 46z"/>`) + `
    <ellipse cx="32" cy="37" rx="26" ry="10" fill="#b27a52"/>
    <path fill="#8d583a" d="M14 35c5-4 12-5 18-5 4 0 7 .4 10 1-6 1-9 4-14 4s-9-1-14 0z"/>` + front(`
    <path fill="#f6dcc0" d="M5 41c8 6 17 8 27 8s19-2 27-8v12c-8 6-17 8-27 8S13 59 5 53z"/>`, 4) + `
    <path fill="none" stroke="${NIGHT}" stroke-width="3.4" stroke-linecap="round" d="M13 50.500c4 1.700 7 2.600 11 3M29 54h9M43 53.300c3-.5 5.500-1.300 8-2.600"/>`,
  // a shoulder pad with a trim and a flame on it
  pauldron: flame('pa', { flip: true, y: -4 }) + front(`
    <path fill="#f6dcc0" d="M9 60V45C9 29 18 18 32 18s23 11 23 27v15z"/>`) + `
    <path fill="#2c4b8c" d="M15 52v-7c0-13 7-21 17-21s17 8 17 21v7z"/>
    <path fill="#1d3568" d="M32 24c10 0 17 8 17 21v7H32z"/>
    <path fill="#ff9a3c" d="M25 48c-3-5 0-9 3-12 1 1 2 3 2 4 2-3 4-6 3-10 6 4 9 12 5 18z"/>
    <path fill="#d39a6c" d="M9 55h46v5H9z"/>`,
  // a base with a magnet pulling at it
  magnets: flame('ma', { y: -2 }) + front(`
    <path fill="#9fb4dc" d="M5 47c0-6 11-10 27-10s27 4 27 10l-3 7c-3 4-12 7-24 7S11 58 8 54z"/>`) + `
    <ellipse cx="32" cy="47" rx="27" ry="10" fill="#33518f"/><ellipse cx="32" cy="47" rx="21" ry="6.800" fill="#1a2f5c"/>
    <ellipse cx="22" cy="47" rx="5" ry="2.500" fill="#eef3ff"/><ellipse cx="42" cy="47" rx="5" ry="2.500" fill="#eef3ff"/>` + front(`
    <path fill="#e2401c" d="M16 38V24c0-9 7-16 16-16s16 7 16 16v14h-9V24c0-4-3-7-7-7s-7 3-7 7v14z"/>`) + `
    <path fill="#f4f7ff" d="M16 31h9v7h-9zM39 31h9v7h-9z"/><path fill="#ff8a5c" d="M19 24c0-7 5-13 13-13 2 0 3 .3 4.500.8C28 12 22 17 22 24v5h-3z"/>`,
  // a card with a name, a picture and rows of rules
  cards: flame('ca', { flip: true, y: -4 }) + front(`<path fill="#b9c8e8" d="m27 17 28 7-8 34-28-7z"/>`) + front(`
    <path fill="#fbeeda" d="M10 22h31a3 3 0 0 1 3 3v32a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V25a3 3 0 0 1 3-3z"/>`) + `
    <path fill="#1d3568" d="M10 22h31a3 3 0 0 1 3 3v12H7V25a3 3 0 0 1 3-3z"/>
    <path fill="#ff9a3c" d="M31 36c-3-3-1-6 1-8 1 1 1 2 1 3 2-2 2-4 2-6 4 3 5 8 2 11z"/>
    <path fill="none" stroke="#fbeeda" stroke-width="3" stroke-linecap="round" d="M12.500 28h11M12.500 32.500h6"/>
    <path fill="none" stroke="#c0623f" stroke-width="3" stroke-linecap="round" d="M12.500 43h26M12.500 48.500h26M12.500 54h15"/>`,
  // a walker with the head of a dog, on its way somewhere
  doggo: flame('do', { y: -7 }) + `
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="${NIGHT}" stroke-width="11" d="M16 42l-6 7 6 8M31 42l8 7-5 8"/><path stroke="#8ea2cb" stroke-width="6" d="M16 42l-6 7 6 8"/><path stroke="#c3d2f2" stroke-width="6" d="M31 42l8 7-5 8"/></g>` + front(`
    <path fill="#c3d2f2" d="M11 56h13l3 5H10zM29 56h14l3 5H28z"/>`) + front(`
    <path fill="#2c4b8c" d="M4 38c-1-9 6-15 16-15 9 0 15 4 17 9l-3 13H11z"/>`) + `
    <path fill="#1d3568" d="M4.500 35H35l-1 10H11l-6.500-7z"/>` + front(`
    <path fill="#d39a6c" d="M34 41l6 8h14l3-6z"/>`) + front(`
    <path fill="#f6dcc0" d="M27 17l8 5 2-9 8 10 5 5 11 3v9l-3 3H37c-6-2-9-7-9-13 0-3-1-8-1-13z"/>`) + `
    <path fill="#e2401c" d="m39 27 9 3.500-1.500 4H40z"/><path fill="${NIGHT}" d="M56 30l5 1v4h-5z"/>`,
}

// the lettering tool gets a burning blackletter capital, cut from the font it is named in
{
  const dw = new URL('../../Deathwatch_Lettering/src/', import.meta.url)
  const { parse } = await import(new URL('vendor/opentype/opentype.module.js', dw))
  const b = readFileSync(new URL('fonts/unifrakturcook-latin-700-normal.woff', dw))
  const font = parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
  const box = font.getPath('D', 0, 0, 100).getBoundingBox()
  const k = 40 / (box.y2 - box.y1)
  const d = font.getPath('D', 32 - ((box.x1 + box.x2) / 2) * k, 60 - box.y2 * k, 100 * k).toPathData(1)
  logos.lettering = flame('le', { y: -4 }) + `<defs><linearGradient id="le-s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#c9d5ec"/><stop offset="1" stop-color="#8ea2cb"/></linearGradient></defs>`
    + front(`<path fill="url(#le-s)" d="${d}"/>`, 6)
}

// the hub: the profile picture, a brush across it, and a wrench across the brush
{
  const sharp = (await import('sharp')).default
  const pic = (await sharp(readFileSync(new URL('src/avatar.jpg', kit))).extract({ left: 40, top: 60, width: 390, height: 390 }).resize(200).webp({ quality: 80 }).toBuffer()).toString('base64')
  const brush = `<path fill="#d9894f" d="M-2.600-6h5.200l1.400 26c.2 5-1.500 12-4 15-2.500-3-4.200-10-4-15z"/><path fill="#e8eefb" d="M-4.600-16h9.200l-1.400 11h-6.400z"/><path fill="#5b86e8" d="M-4.600-16c-3-6 1-11 4-20 5 6 8 14 5.200 20z"/>`
  const wrench = `<path fill="#e8eefb" d="M-4.500-35C-10-33-12.500-28.500-11-23.500c1 4 3.500 6 7 7.500v33.500a9 9 0 1 0 8 0V-16c3.500-1.500 6-3.500 7-7.500 1.500-5-1-9.500-6.500-11.500v10L0-21.800-4.500-25z"/>`
  logos.hub = `<defs><clipPath id="hub-c"><circle cx="32" cy="32" r="28"/></clipPath></defs>
    <circle cx="32" cy="32" r="30.500" fill="#ff8a2e"/><image href="data:image/webp;base64,${pic}" x="4" y="4" width="56" height="56" clip-path="url(#hub-c)"/>
    <g transform="translate(32 34) rotate(45) scale(.92)">${front(brush, 6)}</g>
    <g transform="translate(32 34) rotate(-45) scale(.92)">${front(wrench, 6)}<circle cy="25.500" r="4" fill="${NIGHT}"/><path fill="#b5c4e4" d="M0-13h4v30H0z"/></g>`
}

for (const [name, body] of Object.entries(logos)) writeFileSync(new URL(`logos/${name}.svg`, kit), svg(body))
console.log(Object.keys(logos).join(', '))
