# Instructions for Claude and other agents

This DLS is the baseline for every dashboard and every artifact built for the owner's personal use, in any tool: Claude Duet, Claude artifacts, Claude Code projects, or anywhere else. It does not apply to client or work projects unless the owner says so.

## Before you build

1. Read `master-dashboard-dls.md` and `components.md` in this folder.
2. For a single page or artifact, start from `starter.html`. It holds both CSS files inline, so it works on its own. Change the content and keep the classes.
3. For a multi-file page, load `tokens.css`, then `components.css`, and put `class="panel dls ambient"` on the dashboard's root element.
4. Do not invent new colours, fonts, radii, shadows or motion. Use the tokens. If something is missing, add it to this folder first and say so.

## Rules you must not break

- Dark only. There is no light mode.
- The UI is monochrome: backgrounds, cards, borders, text, buttons, badges and default chart marks are black, white and grey.
- Colour comes only from the five fluorescent highlights `--hl-1` to `--hl-5` and the status tokens. Use highlights in order, starting at `--hl-1`. Never cycle them and never use colour for decoration.
- Every highlight colour has a glow under it, from its `--glow-*` token. Shapes glow; text never glows.
- Cards are frosted glass over a soft colour wash. Coloured shapes and selected pills are tinted glass. Each has a solid fallback, which must stay.
- Buttons, tabs, the date range, inputs and badges are pills.
- Status is never colour alone: every status has an icon and a word.
- Charts start in greys. Add `--hl-1` to the one series or bar that matters. One y axis per chart.
- Money is masked by default, with a Show button that hides it again after 60 seconds and when the tab loses focus.
- Every sentence on the page is plain, complete English.

## Open points

Two choices are not settled yet. Keep the current behaviour until the owner decides.

- Only the leading chart line glows, not every line.
- On devices set to reduce motion, animations stay off until Replay animations is pressed.

## Before you share

Look at the page yourself at desktop width and at 390px. Check that nothing overlaps or overflows, text contrast is at least 4.5 to 1, touch targets are at least 44px on phones, and there are no console errors. Fix what you find before anyone sees it.
