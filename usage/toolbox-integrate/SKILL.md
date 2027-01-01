---
name: toolbox-integrate
description: Bring a web project into Fire's Toolbox, FireB1scuit's family of minihobby tools - the hub button, the scrolling banner, a burning logo, the shared blue-and-flame theme, and its own place on the hub page. Use when the user wants to add, connect or restyle a project as part of the toolbox, the hub or "the umbrella".
argument-hint: <project folder> [button only]
---

# Integrate a project into Fire's Toolbox

What was asked: `$ARGUMENTS`

The first part is the project folder. No folder given: use the current project, unless that is the hub itself; then ask which one. "button only" (or words like it) means: do the parts marked **[button only]** and leave the rest of the project alone.

**The hub** is the repository this file belongs to, two folders up. This skill is normally installed as a link, so follow it first: `realpath "${CLAUDE_SKILL_DIR}"`, then go up twice. Check that `kit/src/tools.json` is there. Below, `HUB` is that folder and `ID` the new tool's short id.

Read `THEME.md` next to this file before changing anything. It says what the colours mean and what the theme must never do.

## Ground rules

- **Looks only.** What the tool does stays exactly as it is: features, saves, exports, shortcuts, offline use. If the look can't be changed without touching behaviour, stop and ask.
- **The project's own rules come first.** Read its `CLAUDE.md`, `README.md` and workflow files. They decide about branches, build steps and colours with a meaning.
- **Publishing needs a yes.** In these projects a push to the default branch goes live. Work on the project's working branch, or make one called `toolbox`, and ask before merging. Adding the tool to the hub goes live too, and a card that leads to a page that isn't there is worse than no card: the tool goes first.
- Leave files that were already changed or uncommitted alone, and out of your commits.
- `src/toolbox` (or wherever the copy lands) is a copy. Change the kit in the hub, never the copy.
- **The other tools stay as they are.** Their menus and banners fetch the list of tools from the hub (`toolbox.json`, made from `kit/src/tools.json`), so the new tool reaches them when the hub is published. Don't sync into them or commit in them for this.

## 1. Look

Find out, and tell the user in a few lines before you start:

1. **Address.** The name of its GitHub repository, exactly, capitals included. That is its folder on `fireb1scuit.github.io` and becomes `path`. The tool must be a static site on GitHub Pages under the same account, or the sideways links don't work. If it isn't there yet, it needs a Pages workflow (see `HUB/.github/workflows/deploy.yml`), relative paths in its build (`base: './'` in Vite), and **Settings > Pages > Source: GitHub Actions**, which only the user can set.
2. **Kind.** Vite/React, plain HTML, or something with its own packaging.
3. **Does it remember unfinished work** after a reload? Try it or read the code. The toolbox links always stay in the same tab, so if it forgets, tell the user: one click on the banner leaves the page and the work is gone.
4. **Layout.** Does the page fill the window? Which things are `position: fixed` or `100vh`?
5. **State.** Tests and build pass *before* you touch it. Take screenshots of the main screens, desktop and phone, to compare with later.

Then choose `ID` (one lowercase word, letters only, not used yet), the name, the line (under 40 characters) and the ad (one sentence with some character). Show them to the user along with the rest; they are easy to change now.

## 2. The kit, in the hub

1. `kit/src/tools.json`: add `{ id, path, name, line, ad }`. The place in the list is its place everywhere, so add it at the end unless asked. This is the list every tool's menu and banner fetch, so it is the one place the new tool has to be for them.
2. `scripts/make-logos.mjs`: draw the logo by the rules in THEME.md and run `node scripts/make-logos.mjs`. It needs the `Deathwatch_Lettering` project next to the hub for one of its letters. Look at the result at 190, 36 and 20 pixels beside the other logos, on dark and on white, and redraw until it holds up.
3. `scripts/build-kit.mjs`: add a line to `homes`.
   - Vite: `{ dir: 'folder/src/toolbox', files: [...ALL, 'toolbox.d.ts', 'toolbox-react.d.ts'], icon: ['ID', 'folder/public/favicon.svg'] }`. Leave `toolbox-react.d.ts` out if it isn't React.
   - Plain HTML: `files: ALL`, and the icon inside the `toolbox` folder.
   - **[button only]** `files: ['toolbox.js', 'fonts.css', 'fonts']` plus the `.d.ts` files it needs, and no `icon`.
   Every home has an `id`: the tool's `ID`.
4. `scripts/serve-all.mjs`: add `path: 'folder/dist'` to `sites` (or the folder that is served).
5. `npm run sync -- ID`. This copies the kit into the new project only, and writes `public/toolbox.json`, the list the other tools fetch. If the project isn't in a folder next to the hub, sync skips it; say so and ask where it should live.
6. `npm run check`. If it says some tool "has a fixed list of tools", that tool's copy is from before the menus followed the hub. Tell the user: it needs `npm run sync -- thatid` and one publish, once, or it won't show the new tool. Don't do it without asking.

## 3. The project

### Vite and React

- `index.html`: `<toolbox-banner current="ID"></toolbox-banner>` directly before the root element, `<meta name="theme-color" content="#0f1b36">`, and the favicon link to `favicon.svg`.
- Entry file, before the project's own styles: `import './toolbox/theme.css'` and `import './toolbox/toolbox.js'`.
- Header, at the far left: `<toolbox-button current="ID" />` and `<h1 className="tb-title"><toolbox-logo tool="ID" />Name</h1>`.
- Leave `src/toolbox` out of ESLint and Prettier.

### Plain HTML

- In the head, before its own CSS: `<link rel="icon" href="toolbox/favicon.svg" type="image/svg+xml">` and `<link rel="stylesheet" href="toolbox/theme.css">`.
- The banner as the first thing in the body, button and title in the header as above, and `<script type="module" src="toolbox/toolbox.js"></script>` at the end.
- If files are listed by hand somewhere (Python package data, a bundler script, a service worker), add the toolbox files there. This fails silently: it works locally and is missing once published.

### Both

- Point the project's own CSS variables at the `--tb-*` ones, in the place where they are defined. Then search for leftover hex colours and font names. Don't rewrite every rule, and don't put hex values from the theme in the project.
- Main button: flame, `--tb-on-flame` text, `--tb-key-lit`. Other buttons: `--tb-raise` and `--tb-key`. Chosen: flame. 3D view: `--tb-stage`.
- `theme.css` makes the body a column of banner and page. So the page itself gets `height: 100%` instead of `100vh`/`100dvh`, and fixed full-screen layers start at `top: var(--tb-banner)`. If the body already is a grid, give it an extra row instead.
- Remove font packages only after checking they aren't used for what the tool *makes*.
- Installable or offline app: raise the service worker's cache version, put the new colours in the manifest and make the PNG icons again from the logo. The service worker must let `../FireB1scuit-s-minihobby-toolbox/toolbox.json` go to the network (or at least try the network first), or its menu stops seeing new tools.
- `README.md`: a short "Fire's Toolbox" section that links to the hub and says the toolbox folder is a copy, changed in the hub with `npm run sync`.

### [button only]

Import `toolbox/fonts.css` and `toolbox/toolbox.js`, put `<toolbox-button current="ID">` at the far left of the top bar, and make room for it on phones if it needs it. No `theme.css`, no banner, no logo, no other change. Ask whether it should get a card on the hub; if not, skip step 4 and leave it out of `tools.json`.

## 4. Its place on the hub

1. **Something for the bench**, made with the tool itself. For an STL: `npm run model -- file.stl name` writes `public/models/name.glb`; keep it under about 500 KB. For something flat, use a WebP, as the cards do.
2. `src/scene.ts`:
   - add `ID` to `ORDER`;
   - in `load()`, load the model, give it a material and `this.add('ID', object, size, yaw, zUp, play?, 'height' | 'width')`. STL models have Z up. `play` is an optional small movement that shows what the tool is for;
   - in `arrange()`, add it to **both** `spots` lists, wide and portrait, and move the others so the row is balanced and nothing overlaps, labels included. The positions are set by hand for the number of tools there is now. Around eight things the bench is full; then discuss another arrangement instead of squeezing.
3. `index.html`, in the same order as `tools.json`: the `.rack` link, the `.tag` (long and short name), the `.chapter` (what it does in two sentences, three true facts, a button), the `.shelf` item. Update the number and the list in the two descriptions at the top ("Six free tools…").
4. `README.md`: the table.
5. `public/share.jpg` shows the bench, so make it again: the page at 1200 by 630 once the fire burns, without the bar, the intro and the arrow.
6. `npm run check` names every place that was forgotten. It has to end with "all in place". `npm test` checks the list the hub publishes.

## 5. Try it

- The project's own tests, lint and build, the same as in step 1. Hub: `npm run build`.
- `npm run serve-all` serves everything on <http://localhost:8090> the way GitHub Pages does. Build the project first.
- In a real browser, no errors in the console:
  - the project's main screens on desktop and at 390 pixels wide, beside the screenshots from step 1. Look for a header that wraps, text on the wrong background, and layers under the banner;
  - one full round of what the tool is for, up to the downloaded file;
  - the button's menu and the banner, with links that arrive;
  - an existing tool, untouched, whose menu and banner now have the new one in it: that is the fetched `toolbox.json` at work. On `localhost:8090` it comes from the hub's `dist`, so build the hub first;
  - the hub: the bench wide and in portrait, the new chapter, the list, and once with reduced motion.

Show the user screenshots or the local address, and list anything you left as it was.

## 6. Publish, after a yes

Ask once and name everything that will go live: the project and the hub. The other tools are not changed; they pick up the new one from the hub's list.

1. The project, by its own way of releasing. Wait for the deploy, then open the real address and see that it is the app and not a README page or a 404.
2. The hub: commit and push `main`. Then open `https://fireb1scuit.github.io/FireB1scuit-s-minihobby-toolbox/toolbox.json` and see the new tool in it.
3. Open the live hub and follow the links to the new tool and back. Open one other tool and see the new one in its menu (GitHub Pages may keep the old list for up to ten minutes).
4. Only if `npm run check` in section 2 found a tool with a fixed list, and the user said yes: that tool's toolbox folder, committed on its working branch and released by its own rules. The resin tool goes through a pull request to `Master`; Deathwatch, Nameplate Forge and Pauldron Forge go from `dev` to `main`.

Commit with the account's no-reply address, never a personal one: compare `git log -3 --format=%ae` in the hub with `git config user.email` in the project.
