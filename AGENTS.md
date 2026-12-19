# AGENTS.md: how to build a dashboard with the Dashboard DLS

This file is for AI agents and for people who brief them. Follow it step by step. Every rule here is checkable, and section 10 is the checklist you must pass before you hand anything over.

DLS version: **2.1.0** (19 December 2026). See `CHANGELOG.md` for what changed and how to upgrade.

## 1. What this is and when to use it

The Dashboard DLS is a dark-only design language for personal dashboards: monochrome black, white and grey, five fluorescent highlight colours used only for data, a soft glow under every coloured shape, iOS 27 style pills, liquid glass cards over a soft colour wash, and small animations.

Use it for every dashboard or personal artifact the owner asks for. Do not use it for client or work projects unless the owner says so.

## 2. Files

| File | You must | What it holds |
|---|---|---|
| `AGENTS.md` | Read all of it | How to build, the rules and the checklist. |
| `tokens.css` | Load first | Every colour, glow, glass, wash, font, radius, space and motion value. |
| `components.css` | Load second | Every part: cards, stat tiles, pills, tabs, badges, charts, glass, glow, animations, icon taps, colour wash. |
| `dls.js` | Load last, at the end of `<body>` | The runtime. **Without it nothing animates**: no icon taps, no entrances, no sliding thumb, no unique wash, no masked money. |
| `starter.html` | Copy for a single-file page | A complete dashboard with all three files inlined. |
| `examples/minimal.html` | Copy for a multi-file page | A small dashboard that links the three files. |
| `master-dashboard-dls.md` | Read when unsure | The rules and the reasons. |
| `components.md` | Read when unsure | Sizes and behaviour of each part. |
| `tokens.json` | Use if you need tokens as data | The same tokens, plus the wash ranges. |
| `CHANGELOG.md` | Read when upgrading | What changed in each version and what to do. |

Never invent colours, fonts, radii, shadows, glows or timings. If something you need is missing, add it to the DLS files first and say so in your handover.

## 3. Pick your path

**A. One HTML file or a Claude artifact.** Copy `starter.html`. It already holds `tokens.css`, `components.css` and `dls.js` inline. Change the content in `panelHTML()` and the data arrays, keep the classes, and set `data-wash` on the root (section 8). Do not add a second copy of `dls.js`.

**B. A multi-file static page.** Start from `examples/minimal.html`. Link `tokens.css`, then `components.css`, and put `<script src="dls.js"></script>` at the end of `<body>`.

**C. React, Next.js, Vue or Svelte, with or without shadcn/ui.**
1. Paste the `:root` block of `tokens.css` into your global stylesheet (in shadcn/ui and Tailwind v4, into `globals.css`, then map the variables with `@theme inline`).
2. Import `components.css` globally, and use its class names in your components.
3. Load `dls.js` once for the whole app, after the page renders: in Next.js, `<Script src="/dls.js" strategy="afterInteractive" />`; elsewhere, a plain `<script>` at the end of `<body>` or a one-time `import` in your root component's effect.
4. `dls.js` watches the page, so roots, cards and buttons that render later still work. It also puts the `motion` class back if a re-render rewrites the root's class list.
5. Do not put a `style` prop on the dashboard root, because it would wipe the wash variables. Use `data-wash`, or spread `DLS.washFor(name)` into the style yourself.

## 4. The page skeleton

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Home energy</title>
  <meta name="dls-version" content="2.1.0">
  <link rel="stylesheet" href="tokens.css">
  <link rel="stylesheet" href="components.css">
</head>
<body class="ambient">
  <main class="wrap">
    <div class="panel dls ambient" data-wash="Home energy">
      <!-- navbar, groups (.grp) of cards, phone tab bar -->
    </div>
  </main>
  <script src="dls.js"></script>
</body>
</html>
```

Three things on the root are required: the classes `panel dls ambient`, `data-wash` with the dashboard's name, and the `dls-version` meta tag in the head so a later upgrade knows where you started.

## 5. Build steps

1. Read this file, then skim `master-dashboard-dls.md`.
2. Pick your path (section 3) and copy the matching file.
3. Set the title, the `dls-version` meta and `data-wash` on the root.
4. Lay out the page: a navbar, then groups (`.grp`) 28px apart, with items 12px apart inside a group. Maximum width 1240px (the `.wrap` class).
5. Build each part from the recipes in section 6. Use only the DLS classes and tokens.
6. Give every button that holds an icon a `data-ic` (section 7).
7. Mask every amount of money (section 6, Masked money).
8. Write every sentence on the page in plain, complete English.
9. Run the checklist in section 10 and fix everything it finds.

## 6. Part recipes

**Card**
```html
<div class="card">
  <div><h4 class="card-t">Monthly use</h4><p class="card-d">Greys for past months, highlight 1 for this month.</p></div>
  ...
</div>
```

**Stat tile.** The trend is green only when the change is good; a rising error rate is red (`bad`).
```html
<div class="card kpi">
  <div class="lab">Energy used<svg class="i"><use href="#i-bolt"/></svg></div>
  <div class="val">412 kWh</div>
  <div class="trend good"><svg class="i" aria-hidden="true"><use href="#i-dn"/></svg><b>6%</b><span>less than last month</span></div>
</div>
```

**Buttons.** One default (white) button per view at most.
```html
<button class="btn btn-default">Add report</button>
<button class="btn btn-outline" data-ic="nudge-down"><svg class="i"><use href="#i-down"/></svg>Export</button>
<button class="btn btn-ghost btn-icon" aria-label="Alerts" data-ic="wiggle"><svg class="i"><use href="#i-bell"/></svg></button>
```

**Tabs, date range and phone tab bar.** `dls.js` adds the sliding glass thumb. Do not add your own `.thumb`.
```html
<div class="tabs" role="tablist" aria-label="Sections">
  <button role="tab" aria-selected="true">Overview</button><button role="tab" aria-selected="false">Rooms</button>
</div>
<div class="seg" role="group" aria-label="Date range">
  <button aria-pressed="false">7 days</button><button aria-pressed="true">30 days</button>
</div>
<nav class="tabbar" aria-label="Sections, phone">
  <button type="button" aria-current="page" data-ic="bounce"><svg class="i"><use href="#i-home"/></svg>Overview</button>
</nav>
```

**Badges.** Status is never colour alone: every status badge has an icon and a word.
```html
<span class="badge b-success"><svg class="i"><use href="#i-check"/></svg>Paid</span>
<span class="badge b-warning"><svg class="i"><use href="#i-alert"/></svg>Pending</span>
```

**Charts.** Put the chart in a card, then let `dls.js` draw it. Lines start with series 1 in full colour and the rest faded; bars start grey with one highlighted bar.
```html
<div class="card">
  <div><h4 class="card-t">Daily use by room</h4><p class="card-d">The kitchen leads.</p></div>
  <div class="chart" id="byRoom"><svg role="img" aria-label="Line chart of daily use for three rooms"></svg></div>
</div>
<script>
  DLS.lineChart(document.getElementById('byRoom'), {
    labels: ['Mon', 'Tue', 'Wed'], unit: ' kWh',
    series: [{ name: 'Kitchen', values: [6.1, 5.8, 6.4] }, { name: 'Bedrooms', values: [2.9, 3.1, 3.0] }]
  });
  DLS.barChart(document.getElementById('monthly'), { labels: ['Oct', 'Nov', 'Dec'], values: [409, 438, 412] }); // last bar is highlighted
</script>
```
If you draw charts yourself, keep the same markup: the chart `<svg>` has `role="img"` and an `aria-label` and sits inside a `.card`; line paths have `class="s"` (the leading one `class="s on"`), `pathLength="1"`, `stroke="var(--hl-N)"` and `style="--g:var(--glow-N)"`; bars have `class="bar"`, and the highlighted bar `class="bar hlbar"`. Otherwise the entrance and glow do not play.

**Progress bars**
```html
<div class="part"><div class="trk"><div class="fil" style="width:62%;--c:var(--hl-1);--g:var(--glow-1);--i:0"></div></div></div>
```

**Masked money.** Amounts, balances and totals are hidden by default. `dls.js` shows them for 60 seconds when Show is pressed, and hides them again when the tab loses focus.
```html
<span data-money>$118.40</span>
<button class="pill" data-money-toggle data-ic="bounce" aria-pressed="false"><svg class="i"><use href="#i-eye"/></svg><span data-money-label>Show</span></button>
```

**Replay and the reduce-motion note.** Every dashboard with charts has a Replay animations button and the note, which `dls.js` shows only on devices set to reduce motion.
```html
<button type="button" class="replay"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">...</svg>Replay animations</button>
<p class="mnote" hidden>Your device is set to reduce motion, so the animations stay off. Tap Replay animations to see them once.</p>
```

## 7. Icon taps (required)

**The rule.** Every button or link that holds an icon plays a small animation on each tap. The movement matches what the icon does. The only exceptions are the Replay animations button and the chart legend.

**What makes it work.** All four are needed. When an earlier build skipped icon taps, one of these was missing:

1. The icon is an inline `<svg class="i">`, either drawn inline or as `<svg class="i"><use href="#i-name"/></svg>`. Icon fonts, `<img>` icons and emoji cannot animate.
2. The button has `data-ic` with one of the nine movements below.
3. `dls.js` is loaded. It adds the animation class to the icon on every tap. **CSS alone does nothing.**
4. The dashboard root has the class `dls`. `dls.js` adds `motion` to it when the device allows motion.

**Which movement to use**

| `data-ic` | Use it for | Movement | Timing |
|---|---|---|---|
| `wiggle` | Bell, notifications, alerts, alarm | Swings from the top like a bell | 0.42s, ease-in-out |
| `spin` | Refresh, sync, reload, settings, gear | One full turn | 0.5s, `cubic-bezier(.16,1,.3,1)` |
| `tick` | Done, complete, confirm, check | Draws its tick mark | 0.26s, ease-out, 0.04s delay |
| `pop` | Favourite, like, save, bookmark, pin | Grows, settles, then fills with its colour | 0.32s, `cubic-bezier(.16,1,.3,1)` |
| `nudge-right` | Next, forward, open, send, go | Steps 4px right and back | 0.28s, ease-out |
| `nudge-left` | Back, previous | Steps 4px left and back | 0.28s, ease-out |
| `nudge-down` | Download, export, expand | Steps 3px down and back | 0.28s, ease-out |
| `nudge-up` | Upload, share, collapse | Steps 3px up and back | 0.28s, ease-out |
| `bounce` | Everything else: search, people, home, chart, filter, menu, add, show | Squeezes and springs back | 0.28s, `cubic-bezier(.16,1,.3,1)` |

**Toggles** (favourite, like, save, pin) also carry `aria-pressed` and their own highlight colour. They animate only when they turn on, and stay as tinted glass in their colour while on:
```html
<button type="button" class="ib" data-ic="pop" aria-pressed="false" style="--c:var(--hl-4);--g:var(--glow-4)">
  <svg class="i" viewBox="0 0 24 24"><path d="..."/></svg><span>Favourite</span>
</button>
```

**Tick** needs a separate tick path with `class="tk"` and `pathLength="1"`:
```html
<button type="button" class="ib" data-ic="tick" aria-pressed="false" style="--c:var(--hl-2);--g:var(--glow-2)">
  <svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path class="tk" pathLength="1" d="m8 12.5 2.8 2.8L16.5 9.5"/></svg><span>Done</span>
</button>
```

**Reduced motion.** On a device set to reduce motion, icons do not move until Replay animations is pressed. Do not override this.

**Playing an icon from code.** `DLS.playIcon(button)` plays a button's movement once, for example when data finishes loading after a refresh.

## 8. A unique colour wash for every dashboard (required)

**The rule.** Each dashboard has its own colour wash behind the glass, so two dashboards never look identical. The wash is made of four soft pools of highlight colour. Only the layout changes; the look and the contrast stay the same.

**The easy way.** Put the dashboard's name in `data-wash` on the root. `dls.js` turns the name into a layout. The same name always gives the same wash, and different names give different washes.
```html
<div class="panel dls ambient" data-wash="Home energy">
```

**Without the runtime** (for example in a CSS-in-JS app), print the CSS once and paste it in:
```js
DLS.washCSS('Home energy');   // in a browser console on any page that loads dls.js
```
Or set the 24 variables by hand within these ranges:

| Variable | Allowed values |
|---|---|
| `--wash-N-c` | Four different highlights, `var(--hl-1)` to `var(--hl-5)`, in any order. |
| `--wash-N-x` | Pools alternate sides, top to bottom: left pools 2% to 12%, right pools 88% to 98%. |
| `--wash-N-y` | Pool 1: 4% to 14%. Pool 2: 28% to 40%. Pool 3: 52% to 64%. Pool 4: 78% to 90%. |
| `--wash-N-w` | 42% to 52%. |
| `--wash-N-h` | 15% to 21%. |
| `--wash-N-s` | Strength. Lime (`--hl-2`) and tangerine (`--hl-4`): 12% to 16%. Cyan, magenta and violet: 16% to 22%. |

**Never** add a fifth pool, raise a strength above its range, use a colour outside the five highlights, put the wash on cards instead of the root, or use a photo or pattern as a background. Text contrast was checked at these strengths and no higher.

## 9. Rules you must not break

- Dark only. There is no light mode.
- Monochrome UI: backgrounds, cards, borders, text, buttons, badges and default chart marks are black, white and grey.
- Colour comes only from the five highlights `--hl-1` to `--hl-5` and the status tokens. Use highlights in order, starting at `--hl-1`. Never cycle them and never use colour for decoration. A sixth series folds into Other.
- Every highlight colour has its glow under it. Shapes glow; text never glows.
- Only the leading chart line glows, not every line.
- Cards are frosted glass over the colour wash, with a solid fallback that must stay.
- Buttons, tabs, the date range, inputs and badges are pills.
- Status is never colour alone: every status has an icon and a word.
- Charts start in greys; add `--hl-1` to the one series or bar that matters. One y axis per chart.
- Money is masked by default.
- Touch targets are at least 44px tall on phones.
- Every sentence on the page is plain, complete English.

## 10. Checklist before you hand over

Go through every line. Do not hand over until all of them are true.

**Set-up**
- [ ] `tokens.css`, `components.css` and `dls.js` are all loaded, in that order, or inlined as in `starter.html`, and `dls.js` is loaded only once.
- [ ] The root has `class="panel dls ambient"` and a `data-wash` with this dashboard's name.
- [ ] The head has `<meta name="dls-version" content="2.1.0">`.

**Look**
- [ ] No colour appears outside the tokens. No light mode.
- [ ] Highlights are used in order from `--hl-1`, only for data, each with its glow.
- [ ] Every chart is in a `.card`, starts in grey or with one leading series, and has `role="img"` and an `aria-label`.
- [ ] Every status badge has an icon and a word.
- [ ] Every amount of money is in `[data-money]`, with a Show button.

**Motion**
- [ ] Every button with an icon has a `data-ic` from section 7, and the icon is an inline `<svg class="i">`.
- [ ] Every toggle has `aria-pressed` and its own `--c` and `--g`.
- [ ] There is a Replay animations button and the reduce-motion note.

**Checks you run**
- [ ] In the browser console, `DLS.audit()` returns no problems.
- [ ] Tap at least three icons and see each one move. Tap a tab and see the thumb slide.
- [ ] Look at the page at 1440px and at 390px wide: nothing overlaps, overflows or gets clipped.
- [ ] Text contrast is at least 4.5 to 1. There are no console errors.
- [ ] Every sentence is plain, complete English.

In your handover, say which DLS version you used and that the checklist passed.

## 11. Versions and upgrades

- The version is in `tokens.json`, at the top of each file, and in the `dls-version` meta tag of every page built with it.
- `CHANGELOG.md` lists every version, newest first. Each entry has an Upgrade section that says exactly what to change in a page built on the previous version, so nobody has to rebuild.
- To upgrade a page: read its `dls-version`, then apply the Upgrade sections of every newer version, oldest first. Change the page's `dls-version` when you finish.
- A patch version (2.1.x) only fixes things. A minor version (2.x.0) only adds things; old pages keep working. A major version (3.0.0) may change the look or rename classes, and its Upgrade section lists every change.
- When you change the DLS itself, add a CHANGELOG entry with an Upgrade section, bump the version everywhere it appears, and run `node tools/sync-starter.mjs` so `starter.html` carries the new files.

## 12. A prompt you can give any AI

Copy this into the AI's instructions along with the repository link or the files:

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
