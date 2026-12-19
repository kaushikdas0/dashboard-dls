# Changelog

Every change to the Dashboard DLS is recorded here, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/):

- **Patch** (2.1.1): fixes only. Nothing to change in your pages unless the entry says so.
- **Minor** (2.2.0): additions only. Pages built on an earlier 2.x version keep working as they are.
- **Major** (3.0.0): the look changes or classes are renamed. The Upgrade section lists every change.

## How to upgrade a page you already built

You do not need to rebuild. Each version below has an **Upgrade** section that lists only what to change in a page built on the version before it.

1. Find the version your page was built on: the `<meta name="dls-version">` tag in its head. A page without the tag was built on 2.0.0.
2. Read the Upgrade sections of every newer version, oldest first, and apply each one.
3. Set the page's `dls-version` tag to the new version.

An AI agent can do this for you. Give it this file and the page, and ask it to apply the Upgrade sections from the page's version to the latest.

## [2.1.0] - 2026-12-19

Makes the DLS usable by any AI agent, fixes icon taps that other builders left out, and gives every dashboard its own colour wash. The approved look does not change.

### Why icon taps went missing

Dashboards built by other AI agents had no icon animations. Four things caused it:

1. The script that plays an icon on each tap lived only inside `starter.html`, mixed with the demo code. A page built from `tokens.css` and `components.css` had no way to get it.
2. Every animation needs the `motion` class on the root, which only that script adds. Only `components.md` mentioned it.
3. The rules said "Set the movement with `data-ic` on the button", which reads as if the attribute alone is enough.
4. Nothing said which buttons need a movement, or which movement fits which icon.

### Added

- `AGENTS.md`: a step-by-step guide for any AI agent, with the files to load, three build paths (single file, multi-file, React and shadcn/ui), copy-paste recipes for every part, the icon tap and colour wash rules, a checklist to pass before handover, and a prompt to give another AI.
- `dls.js`: one runtime for everything that moves. It adds `motion`, plays icon taps, slides the tab and date range thumbs, plays chart entrances and Replay animations, applies the colour wash, masks money, and draws line and bar charts (`DLS.lineChart`, `DLS.barChart`). It watches the page, so it works with React, Vue and Svelte. `DLS.audit()` lists what a page breaks among the rules a script can check.
- Unique colour wash: `data-wash="<dashboard name>"` on the root gives each dashboard its own layout of the four wash pools, from 24 new `--wash-*` tokens. The same name always gives the same wash. Without `data-wash` the page shows the approved 2.0.0 layout.
- Two icon movements: `nudge-left` (back, previous) and `nudge-up` (upload, share, collapse).
- Masked money markup: `data-money` on an amount and `data-money-toggle` on its Show button.
- `examples/minimal.html`: a small dashboard built only from the three files.
- `tools/sync-starter.mjs`: copies the current `tokens.css`, `components.css` and `dls.js` into `starter.html`.
- `CHANGELOG.md` (this file) and the `dls-version` meta tag for pages.
- README rewritten, with screenshots in `docs/screenshots/`, including the minimal example and three colour washes.

### Changed

- `starter.html` now carries `dls.js` inline and keeps only its demo code in its own script. It looks and behaves as before.
- `CLAUDE.md` now points to `AGENTS.md`, the one guide for every agent.
- `.wrap` and `[hidden]` moved from `starter.html` into `components.css`.
- `master-dashboard-dls.md` and `components.md` explain that icon taps need `dls.js`, list the new movements, and describe the colour wash.
- `tokens.json` is now version 2.1.0 and holds the wash tokens and their ranges.
- `reference/index.html` shows version 2.1.0, and its Using it list now names `dls.js`, `AGENTS.md` and `CHANGELOG.md`. Its live sample keeps its own script and looks the same.

### Fixed

- Icon-only buttons are now 44px wide on touch screens, as the spec says. A typo in `components.css` (`G.btn-icon`) had kept them at 38px.

### Upgrade from 2.0.0

For a page that links the DLS files:

1. Replace `tokens.css` and `components.css` with the 2.1.0 files. No class names changed.
2. Add `<script src="dls.js"></script>` at the end of `<body>`.
3. If the page has its own copy of the starter's icon tap, thumb or motion script, remove it, or `dls.js` and that copy will both react to each tap.
4. Add `data-wash="<dashboard name>"` to the root.
5. Check that every button with an icon has a `data-ic` (`AGENTS.md`, section 7). Run `DLS.audit()` in the console to find any that do not.
6. Set `<meta name="dls-version" content="2.1.0">`.

For a page copied from `starter.html`:

1. Replace the whole `<style>` block with `tokens.css` followed by `components.css` from 2.1.0.
2. In the page's own script, delete the parts that `dls.js` now does: the selection groups and thumbs in `wire()`, the motion and IntersectionObserver set-up, the Replay handler, the press feedback, and `playIcon` with its click listener. Keep the legend, the chart drawing and your content. The 2.1.0 `starter.html` shows the result.
3. Paste `dls.js` in its own `<script>` block before the page's script.
4. Steps 4 to 6 above.

For a shadcn/ui or Tailwind project:

1. Add the `--wash-*` tokens from `tokens.css` (between `wash:start` and `wash:end`) to `globals.css`.
2. Replace the `.panel.dls.ambient` rule with the one in `components.css` (between `wash:start` and `wash:end`), and add the `ic-nudge-left` and `ic-nudge-up` keyframes and rules.
3. Load `dls.js` once for the app (`AGENTS.md`, section 3, path C), then steps 4 to 6 above.

### Not changed

- The approved look: colours, glow, glass, type, sizes and motion timings. A page without `data-wash` looks exactly as it did in 2.0.0.

## [2.0.0] - 2026-12-18

The baseline in this repository: the approved fluorescent dark design language.

### Added

- Dark-only monochrome UI built on the shadcn/ui variable names.
- Five fluorescent highlights (cyan, lime, magenta, tangerine, violet), used in order and only for data, each with a soft glow under it.
- iOS 27 style pills for every control, liquid glass highlights, and glass cards over a soft colour wash.
- Micro animations: lines draw in, bars rise, fills grow and the glow lights up last; a sliding thumb for tabs and the date range; icon taps; Replay animations.
- `tokens.css`, `tokens.json`, `components.css`, `starter.html`, `reference/index.html`, `master-dashboard-dls.md`, `components.md`, `CLAUDE.md`, `LICENSE` and `NOTICE.md`.

### Decided

- Only the leading chart line glows.
- On devices set to reduce motion, animations stay off until Replay animations is pressed.

### Known issue

- Icon tile labels and the reduce-motion note use `--fg` and `--muted-fg`, which no token defines, so they show in white instead of grey. This is kept as approved and is still the case in 2.1.0.

[2.1.0]: https://github.com/kaushikdas0/dashboard-dls/compare/98b8484...main
[2.0.0]: https://github.com/kaushikdas0/dashboard-dls/tree/98b8484
