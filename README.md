# Fire's Toolbox

One page that leads to all my minihobby tools: <https://fireb1scuit.github.io/FireB1scuit-s-minihobby-toolbox/>

| Tool | Repository |
| --- | --- |
| Resin2FDM Support Generator | `resin_supports_for_fdm_pipeline` |
| Miniature Base Nameplate Generator | `nameplate-forge` |
| Custom Shoulder Pad Generator | `pauldron-forge` |
| Base Generator with Magnets | `premagnetted-base` |
| Deathwatch Lettering Generator | `Deathwatch_Lettering_Tool` |
| Killteam Nemesis Card Generator | `killteam_nemesis_operative_datacard_maker` |
| Tiny War Doggo Builder | `build-a-tiny-war-doggo` |

## Working on it

```
npm install
npm run dev        # the hub, with live reload
npm run build      # what gets published, in dist/
npm test           # the list of tools the hub publishes, and how the tools read it
```

A push to `main` publishes the page through GitHub Actions.

The page is plain TypeScript with three.js. `src/scene.ts` is the workbench, `src/fire.ts` the flames, `src/cookie.ts` the cookie. Everything on the bench was made with the tool it stands for and lives in `public/models`. Without 3D graphics the page falls back to a plain version with the same links.

## The kit

`kit/` holds what the tools share, so they look like they belong together:

- `kit/src/tools.json`: the list of tools, with their names, links and banner lines. The hub publishes it as [`toolbox.json`](https://fireb1scuit.github.io/FireB1scuit-s-minihobby-toolbox/toolbox.json), with the logos
- `kit/src/toolbox.js`: the hub button with its fold-out menu, the scrolling banner and the logos, as `<toolbox-button>`, `<toolbox-banner>` and `<toolbox-logo>`
- `kit/src/theme.css`: the colours, fonts, sizes and button edges
- `kit/logos`: the logos

Every tool has its own copy, so each one keeps working by itself.

### The menus follow the hub

The menu and the banner in every tool don't rely on their own copy of the list. When a tool opens, its `toolbox.js` fetches `../FireB1scuit-s-minihobby-toolbox/toolbox.json` (all the sites are neighbours on `fireb1scuit.github.io`, so it is the same site) and redraws with what it gets. That list is also kept in the browser, so the next page has it straight away. Offline, on `localhost` without the hub, or when the file is broken, the tool shows the last list it got, or else the one baked in at its last sync.

So adding a tool only takes the new project and the hub: once the hub is published, every other tool lists the new one without being changed. `npm run kit` (and so `dev` and `build`) writes `public/toolbox.json` from `kit/src/tools.json` and the logos.

### Copying the kit

After changing how the kit looks or works (`toolbox.js`, `theme.css`, the fonts), copy it to the tools and publish them:

```
npm run sync               # every tool
npm run sync -- nameplate  # only these tools, by id
```

This expects the projects in folders next to this one. The Kill Team tool only gets the button. `npm run check` notes every tool whose copy is older, and warns about any that still has a fixed list; those need one sync and publish to start following the hub.

## Adding a tool

[usage/](usage/README.md) explains the theme that ties the tools together and holds a Claude Code skill that brings a new project in:

```
node usage/install.mjs                      # once
/toolbox-integrate path/to/the-new-tool     # in Claude Code
```

By hand, follow [the same steps](usage/toolbox-integrate/SKILL.md). `npm run check` says what is still missing.

## Trying all sites together

The links between the sites are relative (`../nameplate-forge/`), because on GitHub Pages they are neighbours. To try them before publishing, build each project and run:

```
npm run serve-all  # http://localhost:8090
```

## Not official

These are fan-made tools, not affiliated with or endorsed by Games Workshop.
