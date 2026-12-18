# Components

Sizes and behaviour for each part. `components.css` implements all of them in plain CSS under the `.dls` class. In a shadcn/ui project, use the matching shadcn component with these tokens and keep these sizes.

## Dashboard root

- `class="panel dls ambient"`: dark background with a soft wash of the five highlight colours, which the glass cards sit over.
- Groups stack 28px apart; items in a group sit 12px apart. Maximum page width 1240px.

## Card

- Frosted glass: dark tint at 44% with a faint white gradient, blur 28px, saturation 1.7, 1px border at white 10%, a bright top edge and a soft drop shadow.
- Corners 22px. Padding 16px. Title 15px semibold, description 13px grey under it.
- Solid `--card` fallback when glass is turned off.

## Stat tile

- Label 13px grey, with an optional 16px icon on the right.
- Value 34px semibold, tabular numbers, letter spacing -0.03em.
- Trend under the value: arrow icon and the change in green or red, then a grey comparison such as "vs last month".
- Green only when the change is good. Money values are masked (see Masked money).

## Button

- Pill, 38px high (44px on touch), padding 0 18px, 14px medium text, 8px gap to a 16px icon. Shrinks to 97% while pressed.
- Default: glossy white pill with dark text. Outline and secondary: grey pill (`--fill`, `--fill-strong` on hover). Ghost: text only.
- One default button per view. Focus: 2px white outline at 60%, 2px offset.

## Input and search

- Pill, 38px high (44px on touch), grey `--fill`, padding 0 16px. Search has a 16px grey icon on the left.
- Text 16px on phones, 14px from 700px wide.

## Tabs, date range and phone tab bar

- Equal-width segments on a grey pill track. A thumb slides under the chosen one by transform only, in 0.34s with `--ease`, no bounce.
- The thumb is clear glass. Under 430px wide, the top tabs hide and a floating glass tab bar sits at the bottom, 48px tall buttons with a 20px icon over an 11px label.

## Badge

- Pill, 24px high, padding 0 10px, 12px medium text.
- Status badges are grey pills with the status colour only in the icon: Paid uses a success check, Pending a warning triangle, Failed a destructive x, New an info circle.
- Solid red badge: `--destructive-solid` with white text. Default badge: glossy white.

## Colour swatch

- 44px high, 12px corners. Tinted glass in its own colour with a shine and a glow under it. Name 13px semibold, hex in mono 11px grey.

## Line chart

- One y axis. Grid lines `--chart-grid`, axis text 11px grey.
- The leading series is full colour, 2.5px, with its glow. Other series fade to 32%.
- The legend is a row of pills; picking one brings that series forward. Hovering a line previews it.

## Bar chart

- Bars `--chart-mono-4` with 4px top corners. The one bar that matters is `--hl-1` tinted glass with a shine, a bright edge, its glow and a value label above it.

## Progress bars

- 8px grooved track. The fill is tinted glass in its highlight colour with a glow under it.

## Icon tiles

- Square pill tiles with a 20px icon over an 11px label. Each moves once on tap, set with `data-ic`: `wiggle`, `spin`, `tick`, `pop`, `nudge-right`, `nudge-down`, `bounce`.
- A toggle such as Favourite turns into tinted glass in its own colour while on.

## Motion

- Animations play only while the root has the `motion` class, which the script adds when the device allows motion. When a card scrolls into view, it plays once: lines draw in, bars rise, fills grow and the glow lights up last.
- A Replay animations button plays everything once, even on a device set to reduce motion.
- On devices set to reduce motion, animations stay off until Replay is pressed. This is an open point.

## Masked money

- Amounts show as dots with a Show pill. Show reveals them for 60 seconds, and they hide again when the tab loses focus.

## Fallbacks

- Reduced transparency, no backdrop blur, high contrast and print: every glass surface turns solid and flat, and the colour wash goes away.
