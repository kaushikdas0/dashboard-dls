# Dashboard DLS

A design language for personal dashboards and artifacts. It is dark only: black, white and grey, with five fluorescent highlight colours that appear only where they mean something, each with a soft glow under it. Controls are iOS 27 style pills, cards and highlights are liquid glass over a soft colour wash, and small animations show data arriving and icons responding to taps.

It is built on the [shadcn/ui](https://ui.shadcn.com/) variable names, so shadcn/ui components pick up these tokens as they are. The look takes its cue from [shadcn UI Kit](https://shadcnuikit.com/); see `NOTICE.md` for what that means.

Version 2, 18 December 2026.

## Files

| File | What it holds |
|---|---|
| `tokens.css` | Every colour, glow, glass, font, radius, space and motion value. Load it first. |
| `tokens.json` | The same tokens as data. |
| `components.css` | Cards, stat tiles, pills, tabs, badges, charts, glass, glow, animations and icon taps. |
| `starter.html` | A complete sample dashboard in one file, with both CSS files inline. Copy it and change the content. |
| `master-dashboard-dls.md` | The rules and the reasons. |
| `components.md` | Sizes and behaviour for each part. |
| `CLAUDE.md` | Instructions for AI agents that build with this DLS. |
| `reference/index.html` | The reference page: live sample, colour tables, rules and checks. |
| `LICENSE`, `NOTICE.md` | MIT licence and credits. |

## Quick start

1. Copy `starter.html` for a single-file page or artifact.
2. Or load the two CSS files in this order and put `class="panel dls ambient"` on the dashboard's root element:

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="components.css">
```

3. In a shadcn/ui and Tailwind v4 project, paste the variables from `tokens.css` into `globals.css` and map them with `@theme inline`, as shadcn's theming docs show.

## Open points

- Only the leading chart line glows for now. Glowing every line is still being decided.
- On devices set to reduce motion, animations stay off until Replay animations is pressed. Whether to keep this is still being decided.

## Licence

MIT. See `LICENSE` and `NOTICE.md`.
