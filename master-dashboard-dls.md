# Master dashboard DLS

The design language for every personal dashboard and artifact. Tokens live in `tokens.css` and `tokens.json`. Part sizes live in `components.md`. The runtime that plays the animations lives in `dls.js`. How to build with it, step by step, is in `AGENTS.md`. This file holds the rules and the reasons.

Version 2.1.0, 19 December 2026. Dark only. See `CHANGELOG.md` for every change.

## 1. Monochrome first

Backgrounds, cards, borders, text, buttons, badges and default chart marks are black, white and grey. Colour comes only from the five highlights and the status colours. This keeps the screen calm, so the few coloured marks carry meaning.

| Token | Value | Use |
|---|---|---|
| `--background` | `#0c0d11` | Page background. |
| `--card` | `#15171c` | Solid card, used where glass is turned off. |
| `--fill` | white at 8% | Grey pills: inputs, secondary buttons, badges. |
| `--fill-strong` | white at 13% | Hover and pressed grey pills. |
| `--foreground` | `#f5f7fa` | Main text. |
| `--muted-foreground` | `#a9acb4` | Labels, descriptions, axis text. |
| `--border` | white at 8% | Hairline borders. |
| `--chart-mono-4` | `#3a3e47` | Background bars that are not the focus. |
| `--chart-grid` | white at 7% | Chart grid lines. |

## 2. Fluorescent highlights, for data only

Use them in this order, starting with cyan. Never cycle them and never use them for decoration. A sixth series folds into Other.

| Token | Colour | Glow | Use |
|---|---|---|---|
| `--hl-1` | `#00eef8` cyan | `--glow-1` | The one series or value to watch. |
| `--hl-2` | `#8ff742` lime | `--glow-2` | Second category. |
| `--hl-3` | `#ff58c5` magenta | `--glow-3` | Third category. |
| `--hl-4` | `#ff9246` tangerine | `--glow-4` | Fourth category. |
| `--hl-5` | `#af87ff` violet | `--glow-5` | Fifth category. |

In a line chart one series leads in full colour and the others fade back; picking a name in the legend brings that series forward. Bar charts start grey and the one bar that matters takes `--hl-1`. A badge's colour sits in its icon, not its fill.

## 3. A glow under every highlight colour

Each highlight has a `--glow-*` token: the same colour at 55%, used as a soft halo under swatches, the highlighted bar, the leading chart line, legend dots, progress bars and status icons. Shapes glow; text never glows, so contrast stays the same.

## 4. Liquid glass

- Cards are frosted glass (dark tint at 44%, blur 28px, saturation 1.7, a bright top edge) over a soft wash of the highlight colours on the dashboard background. Each dashboard has its own wash (section 16).
- Coloured shapes and selected pills are tinted glass: a colour gradient, a shine on the top half and a bright top edge, with the glow underneath.
- The selected tab, date range thumb and legend name are clear glass.
- The nav bar and the phone tab bar float as glass.
- Fallbacks: with reduced transparency, high contrast, print, or no backdrop blur, every glass surface turns solid and flat.

## 5. Pills everywhere

Buttons, tabs, the date range, inputs and badges are pill shaped (`--radius-pill`). Cards use 22px corners and tiles 12 to 14px.

## 6. One sliding motion

The highlight in the tabs, the date range and the phone tab bar slides to the new choice and settles without a bounce, using `--ease`.

## 7. Small animations

When a chart scrolls into view, the leading line draws itself in, the other lines fade in, bars rise from the baseline, progress bars fill, and the glow lights up last. Buttons shrink slightly while pressed, on touch screens too. Replay animations plays everything once.

## 8. Icon taps

Each icon moves once when tapped, in a way that matches what it does: the bell wiggles, refresh and settings spin, done draws its tick, favourite, like and save pop and fill with their colour, arrows nudge their way, and the rest give a soft bounce. Set the movement with `data-ic` on the button: `wiggle`, `spin`, `tick`, `pop`, `nudge-right`, `nudge-left`, `nudge-down`, `nudge-up` or `bounce`.

This needs three things together: an inline `<svg class="i">` icon, the `data-ic` attribute, and `dls.js` on the page. The CSS holds the movements, but only `dls.js` starts one on each tap. Every button that holds an icon gets a movement, except Replay animations and the chart legend. `AGENTS.md`, section 7, has the full table, the timings and copy-paste markup.

## 9. Type

Apple's system font on Apple devices and Geist elsewhere. Page titles 24px bold, stat numbers 34px, card titles 15px, secondary text 13px in grey. Numbers use tabular figures.

## 10. Spacing and layout

Items inside a group sit 12px apart and groups sit 28px apart. The page is at most 1240px wide.

## 11. Stat tiles

Label, then the number, then the trend under it as coloured text with an arrow and what it compares against. A trend is green only when the change is good: a rising error rate is red.

## 12. Phones

On a narrow screen the sections move from the top bar to a floating glass tab bar at the bottom. Touch targets are at least 44px tall.

## 13. Status is never colour alone

Every status has an icon and a word. Success `#00f5a0`, warning `#ffd60a`, info `#5ac8fa`, destructive `#ff8a8f`. A solid red badge or button uses `--destructive-solid` (`#d42a3a`) with white text.

## 14. Money is hidden by default

Amounts, balances and totals are masked, with a Show button that hides them again after 60 seconds and when the tab loses focus.

## 15. Plain English

Every sentence on the page is plain, complete English.

## 16. Every dashboard has its own colour wash

The colour wash is four soft pools of highlight colour behind the glass cards. Each dashboard gets its own layout of pools, so two dashboards never look the same, while the look and the contrast stay the same. Put the dashboard's name in `data-wash` on the root and `dls.js` picks the layout from it: the same name always gives the same wash. The pools alternate left and right from top to bottom, use four different highlights, and stay within fixed strengths (lime and tangerine 12% to 16%, the others 16% to 22%). Without `data-wash`, the page shows the approved version 2 layout. The ranges and the manual recipe are in `AGENTS.md`, section 8.

## Decided

- Only the leading chart line glows. The other lines stay without a glow.
- On devices set to reduce motion, animations stay off until Replay animations is pressed.

## Checks behind version 2

These checks were made on version 2.0.0. Version 2.1.0 keeps the same colours, glass and wash strengths, so they still hold.


- Colour blindness: the closest pair of highlight colours is 18.6 apart for the most common type, well above the target of 8.
- Text contrast: main text is above 16 to 1 and grey text above 4.5 to 1 everywhere, including on glass cards over the brightest part of the colour wash. The white text on the red badge stays above 4.5 to 1.
- Screen sizes: no overflow, clipped text, off-screen parts, small touch targets or overlaps at 360, 390, 430, 768, 1024, 1280 and 1440 pixels wide.
- iPhone taps: every icon animates on tap, and Replay animations plays the charts and icons in turn.
