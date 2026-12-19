# Instructions for Claude

Read `AGENTS.md` before you build anything with this DLS. It is the one guide for every AI agent, Claude included: the files to load, the part recipes, the icon tap and colour wash rules, and the checklist you must pass before you hand over.

This DLS is the baseline for every dashboard and every artifact built for the owner's personal use, in any tool: Claude Duet, Claude artifacts, Claude Code projects, or anywhere else. It does not apply to client or work projects unless the owner says so.

The short version, in case you read nothing else:

1. For one file or an artifact, copy `starter.html`. Otherwise load `tokens.css`, `components.css` and then `dls.js` at the end of `<body>`.
2. Put `class="panel dls ambient"` and `data-wash="<dashboard name>"` on the root.
3. Give every button with an icon a `data-ic` (`AGENTS.md`, section 7). CSS alone does not animate icons; `dls.js` does.
4. Run `DLS.audit()` and the checklist in `AGENTS.md`, section 10, before anyone sees the page.

When you change the DLS itself, follow `AGENTS.md`, section 11: add a `CHANGELOG.md` entry with an Upgrade section, bump the version everywhere, and run `node tools/sync-starter.mjs`.
