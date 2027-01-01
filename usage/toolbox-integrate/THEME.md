# What makes it one toolbox

Every tool has its own repository and its own address, and works without the others. What makes them a family is what a visitor sees: the same blue kitchen, the same fire, the same button top left, and logos that were clearly drawn by one hand.

The source of all of it is `kit/` in the hub repository. When this page and the kit disagree, the kit is right.

## The idea

It all comes from FireB1scuit's profile picture: a cookie on fire, in a dark blue kitchen. That gives two rules.

1. **The room is dark blue and there is one warm light in it.** Backgrounds, bars and panels are blue. Orange is the fire.
2. **Flame means "do this" or "this is on".** The main button, the chosen option, the active tab. It is never decoration, so a screen with nothing chosen and nothing to do has almost no orange outside the banner.

The hub adds a workbench to this: every tool is a thing on the bench, made with that tool.

## Colours

All of them are variables in `kit/src/theme.css`. Tools point their own variables at these and never repeat the hex values.

| Variable | Value | For |
| --- | --- | --- |
| `--tb-night` | `#081020` | behind everything |
| `--tb-panel` | `#0f1b36` | top bar, side panels; also the `theme-color` of the tools |
| `--tb-raise`, `--tb-raise-2` | `#1a2a50`, `#243868` | buttons, cards and rows; the second one under the pointer |
| `--tb-line`, `--tb-line-2` | `#2c4070`, `#56709f` | dividers; edges of fields |
| `--tb-text`, `--tb-dim` | `#f6eee7`, `#aebbd9` | text; secondary text |
| `--tb-cream` | `#fbe3cc` | titles |
| `--tb-flame`, `--tb-flame-2` | `#ff8f3d`, `#ffa962` | the main action and what is on; the second one under the pointer |
| `--tb-on-flame` | `#200d03` | text on flame, never white |
| `--tb-coal` | `#c4541c` | the lower edge of a lit button |
| `--tb-glow` | `#3a2130` | a large chosen area, where full flame would shout |
| `--tb-ok`, `--tb-warn`, `--tb-bad` | `#86dcab`, `#ffd166`, `#ff8b7e` | messages |
| `--tb-focus` | `#ffd166` | keyboard focus ring |
| `--tb-stage` | a blue gradient | behind a 3D view |

There is only a dark version. A tool that had a light theme loses it, unless the owner says otherwise.

**A tool's own signal colours win.** When a hue carries meaning inside a tool, it stays. In the resin tool grey is the model, orange a support, red a failure and green the build plate, and it has rules that say so. Colours of a product (a chapter's colours, a printed card, a preview of paint) are content, not theme, and are never touched.

## Type

- **Dela Gothic One** (`--tb-display`) for the tool's name in its bar, 19px, through the class `tb-title`. Also for one big moment, such as a drop area or the hub's headline. Not for ordinary headings.
- **Barlow** (`--tb-font`) for everything else: 15px, 500 for buttons, 600 for headings and the main button.
- Both come with the kit, so nothing is loaded from Google. Fonts a tool uses for its *output* are content and stay.

## Shapes

- **Buttons are keys.** Flat, corners of 8px (`--tb-radius`), with a thick lower edge: `box-shadow: var(--tb-key)`. The main button is flame with `--tb-key-lit`. Pressing one takes the edge away.
- **One flame button per screen**, the thing you came to do, usually the download.
- No glass, no glow around things, no gradient on buttons, no borders around everything. Raised blue on darker blue does the work.
- The top bar is 60px (`--tb-bar`), the banner above it 34px (`--tb-banner`).
- Touch targets are at least 36px, 44px on phones.

## The three shared parts

`kit/dist/toolbox.js` defines three custom elements that work in plain HTML and in React.

| Element | What it is |
| --- | --- |
| `<toolbox-button current="id">` | the burning cookie, first thing in the top bar on the left. Click goes to the hub; hovering or the small arrow folds out all tools, one tray at a time |
| `<toolbox-banner current="id">` | the strip across the very top that advertises the *other* tools. It can be stopped, and that is remembered |
| `<toolbox-logo tool="id">` | one tool's logo, 36px unless CSS says otherwise |

All links open in the same tab, in every tool. No `target="_blank"` on anything that goes from one tool to another.

The menu and banner texts come from `kit/src/tools.json`. The hub publishes that list, with the logos, as `toolbox.json` next to its page, and every tool fetches it when it opens; the copy baked into each tool's `toolbox.js` is only for when the hub can't be reached. So a new tool appears in every menu as soon as the hub is published, and the other tools are not touched. The links only step sideways (`../nameplate-forge/`), because on GitHub Pages all tools are neighbours, which also makes the fetch a same-site one.

## Logos

**The thing the tool makes, on fire like the cookie.** They are drawn in code, in `scripts/make-logos.mjs`:

- 64 by 64, two flames behind (`flame()`), the thing in front (`front()`, which gives it the dark edge that keeps it readable on any background).
- One object, seen the way you would recognise it, with three or four flat colours: cream `#f6dcc0`, blues `#2c4b8c` and `#c3d2f2`, cookie browns `#b27a52` and `#7a4a30`, flame `#ff9a3c`.
- No text, no thin lines. It has to be recognisable at 20 pixels, beside the others.
- `flip` mirrors the flames, so neighbours don't look stamped.

The logo is also the tool's favicon.

## Words

Texts are in English, short and plain, and speak to someone who paints miniatures, not to a programmer.

- Say what you get: "Magnet holes exactly where you want". No "powerful", "seamless" or "unleash".
- Buttons say what happens: "Open the nameplate generator", "Download STL".
- Numbers and claims have to be true today. Count them in the code, don't copy them from an old README.
- The name on the hub says what the tool makes ("Custom Shoulder Pad Generator"). The tool may keep its own shorter name in its bar.
- Every tool is a fan project: "not affiliated with or endorsed by Games Workshop" where Warhammer names are used.

## What the theme never does

It changes how a tool looks and how you get to the next one. It does not change what a tool does: no moved features, no renamed files, no different exports, no lost saves or keyboard shortcuts.
