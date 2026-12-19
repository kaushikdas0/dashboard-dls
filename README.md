# Dashboard DLS

**A dark-only design language for personal dashboards, built so that people and AI agents get the same result.**

![Version 2.1.0](https://img.shields.io/badge/version-2.1.0-00eef8?style=flat-square&labelColor=0c0d11)
![MIT licence](https://img.shields.io/badge/licence-MIT-8ff742?style=flat-square&labelColor=0c0d11)
![Dark only](https://img.shields.io/badge/theme-dark%20only-af87ff?style=flat-square&labelColor=0c0d11)
![No build step](https://img.shields.io/badge/build-none-ff9246?style=flat-square&labelColor=0c0d11)

![The starter dashboard at desktop width](docs/screenshots/dashboard-desktop.png)

The UI is black, white and grey. Five fluorescent highlight colours appear only where they mean something, each with a soft glow under it. Controls are iOS 27 style pills, cards and highlights are liquid glass over a soft colour wash, and small animations show data arriving and icons responding to taps.

It is plain CSS and one small script, with no build step and no dependencies. It uses the [shadcn/ui](https://ui.shadcn.com/) variable names, so shadcn/ui components pick up the tokens as they are.

## Contents

- [What you get](#what-you-get)
- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [Building with an AI agent](#building-with-an-ai-agent)
- [Icon taps](#icon-taps)
- [A unique colour wash for every dashboard](#a-unique-colour-wash-for-every-dashboard)
- [Files](#files)
- [Versions and upgrades](#versions-and-upgrades)
- [Accessibility and fallbacks](#accessibility-and-fallbacks)
- [Licence and credits](#licence-and-credits)

## What you get

- **Tokens** for every colour, glow, glass surface, wash, font, radius, space and timing, in CSS and JSON.
- **Components**: cards, stat tiles, pill buttons, inputs, tabs, a date range, badges, line and bar charts, progress bars, icon tiles and a floating phone tab bar.
- **A runtime**, `dls.js`, that plays every animation, slides the tab thumbs, draws charts, masks money and gives each dashboard its own colour wash.
- **An AI guide**, `AGENTS.md`, with build steps, copy-paste recipes and a checklist that an agent must pass before handing over.
- **A starter page** that works as a single file or a Claude artifact, and a small multi-file example.

## Screenshots

| Phone, 500px wide | Charts |
|---|---|
| ![The starter dashboard on a narrow screen, with the floating tab bar](docs/screenshots/dashboard-phone.png) | ![Line chart with one leading series, bar chart with one highlighted bar, and progress bars](docs/screenshots/charts.png) |

![Icon tiles: Done and Favourite are switched on and show tinted glass in their own colours](docs/screenshots/icon-taps.png)

![The reference page, with the live sample and the colour tables](docs/screenshots/reference-page.png)

## Quick start

**One file or a Claude artifact.** Copy `starter.html`. It already holds the CSS and the runtime. Change the content, keep the classes, and set `data-wash` on the root to your dashboard's name.

**A multi-file page.** Start from `examples/minimal.html`, which looks like this:

![The minimal example: a Home energy dashboard built only from tokens.css, components.css and dls.js](docs/screenshots/example-minimal.png)

The pattern is:

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="components.css">

<div class="panel dls ambient" data-wash="Home energy">
  ...
</div>

<script src="dls.js"></script>
```

**React, Next.js or shadcn/ui.** Paste the `:root` block of `tokens.css` into `globals.css` and map it with `@theme inline`, import `components.css`, and load `dls.js` once for the app. `AGENTS.md`, section 3, has the details.

## Building with an AI agent

Give the agent this repository and this prompt:

```text
Build this dashboard with the Dashboard DLS (https://github.com/kaushikdas0/dashboard-dls).
Read AGENTS.md first and follow it exactly. Load tokens.css, components.css and dls.js
(or copy starter.html for a single file). Put class="panel dls ambient" and
data-wash="<dashboard name>" on the root. Give every button that has an icon a data-ic
from AGENTS.md section 7, with an inline <svg class="i"> icon. Mask money with
data-money. Use only the DLS tokens and classes. Before you hand over, run DLS.audit()
in the console, go through the checklist in AGENTS.md section 10, and tell me the
DLS version you used.
```

`AGENTS.md` is the one guide for every agent; `CLAUDE.md` points to it. In the browser console, `DLS.audit()` lists anything on the page that breaks the rules a script can check, such as an icon button without a movement or a root without a wash.

## Icon taps

Every button that holds an icon moves once when tapped, in a way that matches what it does. Three things are needed together: an inline `<svg class="i">` icon, a `data-ic` attribute, and `dls.js` on the page. CSS alone does not play them.

```html
<button class="btn btn-ghost btn-icon" aria-label="Alerts" data-ic="wiggle">
  <svg class="i"><use href="#i-bell"/></svg>
</button>
```

| `data-ic` | Use it for |
|---|---|
| `wiggle` | Bell, notifications, alerts |
| `spin` | Refresh, sync, settings |
| `tick` | Done, complete, confirm |
| `pop` | Favourite, like, save, pin |
| `nudge-right`, `nudge-left` | Next and forward, back and previous |
| `nudge-down`, `nudge-up` | Download and export, upload and share |
| `bounce` | Everything else |

Timings, toggles and the markup for each are in `AGENTS.md`, section 7.

## A unique colour wash for every dashboard

The glass cards sit over four soft pools of highlight colour. Put the dashboard's name in `data-wash` on the root, and `dls.js` turns the name into its own layout of pools. The same name always gives the same wash, and the strengths stay inside the ranges where text contrast was checked. Without `data-wash`, the page shows the approved default.

```html
<div class="panel dls ambient" data-wash="Spending">
```

![Three dashboards with the same content and different data-wash names, each with its own colour pools](docs/screenshots/colour-washes.png)

For a page that cannot run the script, `DLS.washCSS("Spending")` prints the CSS to paste in, and `AGENTS.md`, section 8, gives the ranges for setting it by hand. `examples/washes.html` shows three dashboards side by side.

## Files

| File | What it holds |
|---|---|
| `tokens.css` | Every colour, glow, glass, wash, font, radius, space and motion value. Load it first. |
| `components.css` | Every part, the glass, the glow, the animations and the colour wash. Load it second. |
| `dls.js` | The runtime: motion, icon taps, sliding thumbs, entrances, charts, the wash and masked money. Load it last. |
| `tokens.json` | The tokens as data, with the wash ranges. |
| `starter.html` | A complete dashboard in one file, with all three files inline. |
| `examples/minimal.html` | A small dashboard that links the three files. |
| `examples/washes.html` | Three dashboards with different washes. |
| `AGENTS.md` | The guide for AI agents: build steps, recipes, rules and the handover checklist. |
| `CLAUDE.md` | Points Claude to `AGENTS.md`. |
| `master-dashboard-dls.md` | The rules and the reasons. |
| `components.md` | Sizes and behaviour of each part. |
| `reference/index.html` | The reference page: live sample, colour tables, rules and checks. |
| `CHANGELOG.md` | Every version, with upgrade steps. |
| `tools/sync-starter.mjs` | Copies the current CSS and runtime into `starter.html`. |
| `LICENSE`, `NOTICE.md` | MIT licence and credits. |

## Versions and upgrades

The DLS follows [Semantic Versioning](https://semver.org/). A patch version only fixes things, a minor version only adds things, and a major version may change the look. Every page built with it carries its version in a meta tag:

```html
<meta name="dls-version" content="2.1.0">
```

`CHANGELOG.md` lists every version with an **Upgrade** section that says exactly what to change in a page built on the version before. To upgrade, apply the Upgrade sections from your page's version to the latest, oldest first. There is no need to rebuild, and an AI agent can do it from the changelog alone.

When you change the DLS itself, add a changelog entry with an Upgrade section, bump the version in every file, and run `node tools/sync-starter.mjs`.

## Accessibility and fallbacks

- Main text is above 16 to 1 contrast and grey text above 4.5 to 1, including on glass over the brightest part of the wash.
- Status is never colour alone: every status has an icon and a word.
- On a device set to reduce motion, nothing moves until Replay animations is pressed.
- With reduced transparency, high contrast, print or no backdrop blur, every glass surface turns solid and flat.
- Touch targets are at least 44px tall on phones, and the layout holds from 360px to 1440px wide.
- Money is masked by default and hides again after 60 seconds or when the tab loses focus.

## Decided

- Only the leading chart line glows.
- On devices set to reduce motion, animations stay off until Replay animations is pressed.

## Licence and credits

MIT. See `LICENSE`. The DLS is styled after [shadcn UI Kit](https://shadcnuikit.com/) but copies none of its code or files, and is not affiliated with it or with shadcn/ui. `NOTICE.md` lists what it builds on.
