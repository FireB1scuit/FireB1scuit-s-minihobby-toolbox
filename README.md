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

## Working on it

```
npm install
npm run dev        # the hub, with live reload
npm run build      # what gets published, in dist/
```

A push to `main` publishes the page through GitHub Actions.

The page is plain TypeScript with three.js. `src/scene.ts` is the workbench, `src/fire.ts` the flames, `src/cookie.ts` the cookie. Everything on the bench was made with the tool it stands for and lives in `public/models`. Without 3D graphics the page falls back to a plain version with the same links.

## The kit

`kit/` holds what the tools share, so they look like they belong together:

- `kit/src/tools.json`: the list of tools, with their names, links and banner lines
- `kit/src/toolbox.js`: the hub button with its fold-out menu, the scrolling banner and the logos, as `<toolbox-button>`, `<toolbox-banner>` and `<toolbox-logo>`
- `kit/src/theme.css`: the colours, fonts, sizes and button edges
- `kit/logos`: the logos

Every tool has its own copy, so each one keeps working by itself. After changing anything in `kit/`, copy it to the tools and publish them:

```
npm run sync
```

This expects the projects in folders next to this one. The Kill Team tool only gets the button.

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
