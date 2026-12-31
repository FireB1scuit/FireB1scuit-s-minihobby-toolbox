// Fire's Toolbox: the parts every tool shares. Built in the toolbox hub (kit/src) and copied here
// by its `npm run sync`, so change it there, not here.
//   <toolbox-button current="nameplate">  the hub button; hovering it folds out all the tools
//   <toolbox-banner current="nameplate">  the strip that advertises the other tools
//   <toolbox-logo tool="nameplate">       one tool's logo
// Add `new-tab` to the first two on a tool that forgets its work when you leave the page.
const DATA = /*DATA*/ {};
const LOGOS = /*LOGOS*/ {};

// The tools are neighbours: every one is a folder next to this one, so links only step sideways.
const href = (path) => `../${path}/`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const BASE = `
  :host { --night: #081020; --panel: #101d39; --raise: #1b2c52; --line: #31477a; --cream: #fbeadb; --dim: #b3bfdc; --flame: #ff8f3d;
    font: 500 15px/1.3 Barlow, "Segoe UI", system-ui, sans-serif; color: var(--cream); }
  :host([hidden]) { display: none; }
  * { box-sizing: border-box; }
  a { color: inherit; text-decoration: none; }
  svg { display: block; width: 100%; height: 100%; overflow: visible; }
  button { font: inherit; color: inherit; cursor: pointer; }
  :focus-visible { outline: 3px solid #ffd166; outline-offset: 2px; }
`;

class ToolboxLogo extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>:host{display:inline-block;flex:none;width:36px;height:36px}svg{display:block;width:100%;height:100%;overflow:visible}</style>${LOGOS[this.getAttribute('tool')] ?? ''}`;
  }
}

class ToolboxButton extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const here = this.getAttribute('current');
    const tab = this.hasAttribute('new-tab') ? ' target="_blank" rel="noopener"' : '';
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${BASE}
      :host { display: inline-flex; flex: none; align-items: center; }
      .home { display: block; width: var(--toolbox-size, 44px); height: var(--toolbox-size, 44px); border-radius: 50%; transition: transform .25s cubic-bezier(.3, 1.6, .5, 1); }
      .home:hover, .open .home { transform: rotate(-10deg) scale(1.08); }
      .more { display: grid; place-items: center; width: 22px; height: 36px; margin-left: 1px; padding: 0; border: 0; border-radius: 6px; background: none; }
      .more svg { width: 11px; height: 7px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: transform .2s; }
      .open .more svg { transform: rotate(180deg); }
      .wrap { display: flex; align-items: center; }
      .menu { position: fixed; inset: auto; margin: 0; padding: 12px 0 0; border: 0; background: none; overflow: visible; color: inherit; width: min(660px, calc(100vw - 16px)); max-height: none; perspective: 1100px; }
      .tray { display: grid; grid-template-columns: 1fr 1fr; background: var(--panel); border: 1px solid var(--line); border-top: 0; transform-origin: 50% 0; backface-visibility: hidden; }
      .tray:first-child { display: block; border-top: 1px solid var(--line); border-radius: 12px 12px 0 0; background: var(--raise); }
      .tray:last-child { border-radius: 0 0 12px 12px; box-shadow: 0 26px 50px rgba(2, 5, 14, .65); }
      .tray:not(:first-child) a + a { border-left: 1px solid var(--line); }
      .tray a { display: flex; align-items: center; gap: 13px; padding: 12px 14px; min-width: 0; }
      .tray:last-child a:first-child { border-radius: 0 0 0 11px; } .tray:last-child a:last-child { border-radius: 0 0 11px 0; }
      .tray:last-child a:only-child { grid-column: 1 / -1; border-radius: 0 0 11px 11px; }
      .tray a:hover { background: #28407a; }
      .tray:first-child a { border-radius: 11px 11px 0 0; font-weight: 600; }
      .tray a:focus-visible { outline-offset: -3px; }
      .tray i { flex: none; width: 48px; height: 48px; transition: transform .25s cubic-bezier(.3, 1.6, .5, 1); }
      .tray:first-child i { width: 30px; height: 30px; }
      .tray a:hover i { transform: scale(1.12) rotate(-4deg); }
      .tray b { display: block; font-weight: 600; line-height: 1.2; }
      .tray small { display: block; margin-top: 2px; font-size: 14px; font-weight: 400; color: var(--dim); }
      .tray [aria-current] { background: #0b1530; } .tray [aria-current] small { color: var(--flame); }
      /* folds out one tray at a time, like the box it is named after */
      @keyframes unfold { from { transform: rotateX(-92deg); filter: brightness(.35); } 65% { transform: rotateX(9deg); } to { transform: none; filter: none; } }
      .open .tray { animation: unfold .34s cubic-bezier(.3, .7, .4, 1) both; animation-delay: calc(var(--n) * 75ms); }
      @media (max-width: 560px) { .tray { grid-template-columns: 1fr; } .tray:not(:first-child) a + a { border-left: 0; border-top: 1px solid var(--line); } .tray a { padding: 8px 12px; } .tray i { width: 38px; height: 38px; }
        .tray:last-child a:first-child { border-radius: 0; } .tray:last-child a:last-child { border-radius: 0 0 11px 11px; } }
      @media (prefers-reduced-motion: reduce) { .open .tray { animation: none; } .home, .tray i, .more svg { transition: none; } }
    </style>
    <div class="wrap"><a class="home" href="${href(DATA.hub.path)}"${tab} aria-label="${esc(DATA.hub.name)}, all tools">${LOGOS.hub}</a><button type="button" class="more" aria-expanded="false" aria-label="Show all tools"><svg viewBox="0 0 11 7" aria-hidden="true"><path d="m1 1 4.500 4.500L10 1"/></svg></button>
    <nav class="menu" popover="manual" aria-label="${esc(DATA.hub.name)}"><div class="tray" style="--n:0"><a href="${href(DATA.hub.path)}"${tab}><i>${LOGOS.hub}</i>${esc(DATA.hub.name)}: see everything in the box</a></div>${DATA.tools.flatMap((_, n) => (n % 2 ? [] : [n])).map((n) => `<div class="tray" style="--n:${n / 2 + 1}">${DATA.tools.slice(n, n + 2).map((t) => `<a href="${href(t.path)}"${t.id === here ? ' aria-current="page"' : tab}><i>${LOGOS[t.id]}</i><span><b>${esc(t.name)}</b><small>${t.id === here ? 'You are here' : esc(t.line)}</small></span></a>`).join('')}</div>`).join('')}</nav></div>`;

    const wrap = root.querySelector('.wrap'), menu = root.querySelector('.menu'), more = root.querySelector('.more');
    if (here === 'hub') root.querySelector('.home').setAttribute('aria-current', 'page');
    let timer = 0;
    const isOpen = () => wrap.classList.contains('open');
    const place = () => {
      const r = this.getBoundingClientRect();
      menu.style.left = `${Math.max(8, Math.min(r.left - 4, innerWidth - menu.offsetWidth - 8))}px`;
      menu.style.top = `${r.bottom - 4}px`;
    };
    const set = (open) => {
      clearTimeout(timer);
      if (open === isOpen()) return;
      wrap.classList.toggle('open', open);
      more.setAttribute('aria-expanded', String(open));
      if (open) { menu.showPopover?.(); place(); } else menu.hidePopover?.();
    };
    const soon = (open, ms) => { clearTimeout(timer); timer = setTimeout(() => set(open), ms); };
    wrap.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && soon(true, 70));
    wrap.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && soon(false, 260));
    more.addEventListener('click', () => { const open = more.getAttribute('aria-expanded') !== 'true'; set(open); });
    root.addEventListener('focusout', (e) => { if (isOpen() && !root.contains(e.relatedTarget) && !wrap.matches(':hover')) soon(false, 60); });
    // Escape shuts the menu and nothing else in the tool
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); set(false); more.focus(); } });
    addEventListener('pointerdown', (e) => { if (isOpen() && !e.composedPath().includes(this)) set(false); }, true);
    addEventListener('resize', () => isOpen() && place());
  }
}

class ToolboxBanner extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const here = this.getAttribute('current');
    const tab = this.hasAttribute('new-tab') ? ' target="_blank" rel="noopener"' : '';
    const at = DATA.tools.findIndex((t) => t.id === here);
    const rest = [...DATA.tools.slice(at + 1), ...DATA.tools.slice(0, Math.max(at, 0))]; // starts with the next tool along
    const ads = (copy) => `<ul${copy ? ' aria-hidden="true"' : ''}>${rest.map((t) => `<li><a href="${href(t.path)}"${tab}${copy ? ' tabindex="-1"' : ''}><i>${LOGOS[t.id]}</i><b>${esc(t.name)}</b><span>${esc(t.ad)}</span></a></li>`).join('')}</ul>`;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${BASE}
      :host { display: block; position: relative; height: 34px; overflow: hidden; background: linear-gradient(90deg, #2a0f0a, #7c2a12 22%, #a63d14 50%, #7c2a12 78%, #2a0f0a); }
      .run { display: flex; width: max-content; height: 100%; }
      .run.on { animation: run var(--time, 90s) linear infinite; }
      .run:hover, .run:focus-within, .still .run { animation-play-state: paused; }
      @keyframes run { to { transform: translateX(-50%); } }
      ul { display: flex; margin: 0; padding: 0; list-style: none; }
      a { display: flex; align-items: center; gap: 9px; height: 34px; padding: 0 30px; white-space: nowrap; }
      a:hover { background: rgba(8, 16, 32, .5); } a:focus-visible { outline-offset: -3px; }
      a:hover b { text-decoration: underline; text-underline-offset: 3px; }
      i { width: 26px; height: 26px; } b { font-weight: 600; color: #fff; } span { color: #ffe1c7; }
      .stop { position: absolute; right: 0; top: 0; width: 38px; height: 34px; padding: 0 0 0 8px; border: 0; display: grid; place-items: center; background: linear-gradient(90deg, transparent, #2a0f0a 35%); }
      .stop svg { width: 12px; height: 12px; fill: currentColor; opacity: .75; } .stop:hover svg { opacity: 1; } .stop:focus-visible { outline-offset: -3px; }
      .still .pause, div:not(.still) > .stop .play { display: none; }
      @media (prefers-reduced-motion: reduce) { .run.on { animation: none; } .box { height: 100%; overflow-x: auto; scrollbar-width: none; } .stop, ul[aria-hidden] { display: none; } }
    </style>
    <div class="box" role="region" aria-label="Other tools in ${esc(DATA.hub.name)}"><div class="run">${ads(false)}${ads(true)}</div><button type="button" class="stop"><svg viewBox="0 0 12 12" aria-hidden="true"><path class="pause" d="M2 1h3v10H2zM7 1h3v10H7z"/><path class="play" d="M2 .5 11 6l-9 5.500z"/></svg></button></div>`;
    const box = root.querySelector('.box'), run = root.querySelector('.run'), stop = root.querySelector('.stop');
    const KEY = 'fires-toolbox-banner';
    const still = (on) => { box.classList.toggle('still', on); stop.setAttribute('aria-label', on ? 'Start the scrolling' : 'Stop the scrolling'); stop.title = stop.getAttribute('aria-label'); };
    let paused = false;
    try { paused = localStorage.getItem(KEY) === 'still'; } catch { /* storage is off: it just starts moving */ }
    still(paused);
    stop.addEventListener('click', () => { paused = !paused; still(paused); try { if (paused) localStorage.setItem(KEY, 'still'); else localStorage.removeItem(KEY); } catch { /* not remembered */ } });
    // the same reading speed however long the row is
    const pace = () => { run.style.setProperty('--time', `${Math.max(20, run.scrollWidth / 2 / 42)}s`); run.classList.add('on'); };
    requestAnimationFrame(pace);
    document.fonts?.ready.then(pace);
  }
}

for (const [name, part] of [['toolbox-logo', ToolboxLogo], ['toolbox-button', ToolboxButton], ['toolbox-banner', ToolboxBanner]]) if (!customElements.get(name)) customElements.define(name, part);
export const TOOLBOX = DATA;
