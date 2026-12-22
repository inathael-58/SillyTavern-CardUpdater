# Card Updater — handoff for coding agents

Repo `inathael-58/SillyTavern-CardUpdater` (public) · SillyTavern extension · version **1.7.2** · default branch `main` · handoff written 2026-12-09.

The README is the user guide (Thai). This file is for whoever changes the code.

## What it does

Update a character card, its lorebook and regex in place from new files, keeping the card's file name so every chat stays linked. Detects what each picked file is. Handles Tavern Helper cards piece by piece and keeps player state.

## Where its data lives

No own database; writes the card, the lorebook and ST's regex settings.

## Talks to

Public API `CardUpdater.open({ avatar })` (used by Reverie). Writes scripts through `TavernHelper.replaceScriptTrees` when Tavern Helper holds the character.

## Files

- `README.md` (146 lines) — User guide (Thai).
- `index.js` (2397 lines) — Card Updater — SillyTavern UI extension One button in the character panel. Pick one or more files — it tells what each one is: • a character card → replaces the open…
- `manifest.json` (12 lines) — ST extension manifest.
- `style.css` (157 lines) — Card Updater
- `test/manifest-ids.test.mjs` (42 lines) — node --test test/*.test.mjs
- `test/open-api.test.mjs` (114 lines) — node --test test/*.test.mjs The public API (CardUpdater.open) — what can run without SillyTavern or a browser.
- `test/stale-entries.test.mjs` (66 lines) — node --test test/*.test.mjs Loads index.js without SillyTavern: a no-op jQuery keeps init() from running.
- `test/tags.test.mjs` (76 lines) — node --test test/*.test.mjs
- `test/th-holds.test.mjs` (41 lines) — node --test test/*.test.mjs When an update of a Tavern Helper card has to go through Tavern Helper's own copy of the scripts.

## Build, test, release

- No automated tests. Check changes by reasoning and, for UI, on a phone-width screen.
- Release: bump `manifest.json` version **and** `const VERSION` in `index.js` together.

## Watch out

- The owner uses this to update her own bots instead of delete-and-reimport. Keeping chats linked is the whole point: never change the card's file name.
- Tests load index.js without SillyTavern by stubbing jQuery with a no-op; keep `init()` behind that guard.
- Script/regex ids are read from `scripts`/`regex` too; never skip all of a card's scripts (1.7.2 fix).

## Latest changes (newest first)

- 2026-12-02 Read script/regex ids from `scripts`/`regex` too; never skip all of a card's scripts (1.7.2)
- 2026-11-21 Tavern Helper card: write scripts through Tavern Helper whenever it holds the character (1.7.1)
- 2026-11-17 Update the character's tags with the card (1.7.0)
- 2026-11-16 Public API for other extensions: CardUpdater.open({ avatar }) (1.6.0)
- 2026-10-28 Tavern Helper card: choose Clean or Modify for the linked lorebook (1.5.0)
- 2026-10-28 Find old card lorebook entries without a manifest; tick untouched ones (1.4.1)

---

## Rules shared by every inathael-58 SillyTavern extension

These repos were built as one family. The same rules hold in all of them.

### Who uses this and where
- Owner: Kitima (GitHub `inathael-58`), Thai. User-facing text (UI labels, toasts, README) is **Thai**; code comments and commit messages are **English**.
- Runs on **hosted SillyTavern** (a VPS the owner cannot configure: no server plugins, no config changes) and **TauriTavern** (native SillyTavern port) on iPhone and iPad. Phones are the main screen. Every iPhone browser is WebKit, so test assumptions against iOS Safari, not desktop Chrome.
- Installed through SillyTavern → Extensions → Install extension → repo URL. Anything that needs a server plugin is not an option.

### Workflow
- Work on a branch, open a PR, merge into the default branch. Past branches are named `claude/<name>`; use any name you like.
- Commit messages: one English line in the imperative, with the new version in parentheses when it is a release, e.g. `Keep the tray under Quick Dock's z-index (1.6.4)`.
- Change only what the task asks. Do not rewrite or reformat whole files; these files are tuned by hand and a rewrite loses fixes that are not obvious from the code.

### Versions (this has broken several times)
- A release bumps **both** `manifest.json` → `"version"` **and** `const VERSION` in the code (see the repo section for which file). The update toast compares the two; if they differ it loops forever ("tap to load the new version" never goes away).
- After editing `manifest.json`, check it still parses (`node -e "JSON.parse(require('fs').readFileSync('manifest.json'))"`). A commit once left it empty and the extension stopped loading.

### Shared files: copy whole, never edit in one repo only
These files are identical across repos. Never patch them locally. If one must change, bump its version constant and copy the same file to every repo that has it.
- `theme-palette.js` (`PALETTE_VERSION 4`): readable, opaque colors computed from the user's theme.
- `float-colors.js`: adaptive colors for floating buttons.
- `night-palette.js` (`NIGHT_VERSION 1`): dark-room night mode.
- `diagnostics.js`: on-screen Diagnose button (phones have no console).

### Code layout
- Pure logic lives in `lib.js` / `core.js` / `engine.js` with **no DOM and no SillyTavern imports**, so it runs under `node --test`. Keep it that way: put new logic there and test it.
- Run the tests before every commit when the repo has them (`npm test` or `node --test …`, see the repo section).
- Prefer `SillyTavern.getContext()` over importing ST's internal modules (`../../../script.js` etc.); internal imports break when ST updates.
- Each extension exposes itself on `globalThis.<Name>` and some talk to each other (see "Talks to"). Do not rename those globals, events or element ids.

### Phone UI rules (each one cost a release)
- **No `transform` on `position: fixed` elements.** ST puts a 3D perspective on `<html>`; WebKit then draws fixed layers wrongly. Place floating buttons in px from `visualViewport`.
- Size full-screen layers with `100vh` then `100dvh`, never `height: 100%` or `top:0; bottom:0` (can be 0px tall on iPhone).
- Open panels from `click`, not `pointerup`/`touchend` (the same tap otherwise closes it). Let the backdrop ignore clicks for ~450 ms after opening.
- Un-hide the panel first, then render, and catch render errors so they show on screen.
- Settings panel (Extensions tab): long dropdown options and unbroken Thai text widen the whole column on iPhone. Constrain width (`min-width: 0`, `max-width: 100%`, `overflow-wrap: anywhere`) and test at 375 px.
- Respect Reduced Motion, but keep busy spinners turning (slower).

### Look: one visual system
- Information panels are **opaque**; floating buttons may stay translucent.
- Contrast floor on panels: text 4.5:1; icons, accent borders, state colors 3:1. Take colors from the palette variables, never literal hex.
- One accent per extension. One grey family. At most four border radii, defined once as tokens on `:root`.
- Icons are Font Awesome classes (ST already loads them), not emoji. No decorative gradients, glow, sparkles or confetti on extension chrome.
- Old code breaks some of these; apply them to what you touch, don't mass-rewrite.

Full guides are in the `skills/` folder of the handoff pack: `sillytavern-extension-overlays`, `sillytavern-extension-settings-ui`, `sillytavern-theme-colors`. Read the matching one before UI work.

### Thai text
- When writing Thai text that a chat model will read (prompts, greetings), put no space before or after names or `{{user}}`; models copy the spacing.
- Thai has no word spaces. Word splitting uses `Intl.Segmenter('th')`. Keep this in mind for search, keyword matching and line wrapping.

## Efficient Execution & Token Budget
- **Targeted Reads:** Read only files directly relevant to the task. Avoid broad codebase scans when target files are known.
- **No Redundant Reads:** Do not reread an already-inspected file unless it was modified, new evidence requires it, or prior details were lost after context compaction.
- **No Loop Verification:** Reuse findings from previous reads and tool outputs. Do not repeatedly summarize, re-plan, or re-verify established facts.
- **Strict Subagent & Browser Policy:** Never spawn subagents, browser agents, or Playwright unless explicitly requested or strictly required for the task.
- **Scoped Testing:** Run only tests directly related to the changed files or functions (e.g., skip full test suites for CSS/UI tweaks).
- **Stop When Done:** Make focused edits, verify once, then stop immediately and report. If blocked, state the exact blocker instead of repeating the same checks.
