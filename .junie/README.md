# `.junie/` — JetBrains Junie CLI session evidence

On **2026-12-28, 22:02–22:05 KST**, the JetBrains AI Coding Agent **Junie** ran headless on this
repository, using the JetBrains AI Ultimate licence from the Cloud9 × JetBrains hackathon
(All Products Pack + AI Ultimate codes redeemed on the JetBrains account the same evening).

| Item | Value |
| --- | --- |
| Agent | JetBrains **Junie CLI 26.9.7** (build 3110.7, `@jetbrains/junie` 3110.7.0, Node 22) |
| Mode | non-interactive headless: `junie --output-format json --task "…"` (no IDE window, no display in this sandbox) |
| Auth | Junie CLI token generated at `junie.jetbrains.com/cli` for the JetBrains account (the token is not stored in this repository) |
| Session id | `session-261228-220237-mhei` |
| Models | gemini-3.7-flash (22 calls) · gpt-4.1-mini (30) · gpt-5.4-nano (12) · gpt-4.1 (1) — usage cost ≈ $0.116 |
| Licence | JetBrains AI Ultimate (2 months, active to 2027-02-28) on top of All Products Pack (redeemed first, as the activation condition requires) |

## What Junie changed

The task (`prompt.md`) asked for **one real, small accessibility gap** in the game flow.

- **Gap found.** Keyboard / switch users could start a session from the attract screen and drive the
  summary, initials and leaderboard screens, but during the six play rounds `Space`/`Enter` did
  nothing: no early-click nudge during READY/WATCH, and no way to make a call during NOW.
- **Change** (`js/main.js`, `onKeyDown`, **+14 lines** — see `change.diff`): `Space`/`Enter` during
  COUNT/SHOW shows the same non-consuming `TOO EARLY — WAIT UNTIL THEY VANISH` nudge as a mouse
  click, and during AIM calls `commitRound(game.pointer)` — the call lands on the last pointer
  position (virtual-space centre `800,450` if the pointer never moved), scored by distance exactly
  like a click.
- **Review.** The owner read the diff, kept it unchanged, and committed it together with this
  folder. No dependencies, no DOM-id changes, no test-count changes, no doc claims added beyond
  what ran.

## Verification

- **Inside the session (Junie's own run):** `node --test tests/unit.test.mjs` 60/60 ·
  `python3 tests/static_checks.py` 19/19.
- **Owner re-run after the session:** `python3 tests/run_all.py` → static 19/19 · unit 60/60 ·
  E2E 93/93, 0 console errors, 0 external requests (126 same-origin requests).
  One intermediate E2E run hit a pre-existing timing race in the `live combo HUD` check (it reads
  `#hud-combo` right after the state flips to feedback, before the next animation frame paints the
  text — the Junie change does not touch the HUD, pointer or scoring paths); the immediate re-run
  passed 93/93.
- **Keyboard probe (`keyboard_probe.py`, output in `keyboard_probe_output.txt`):** 9/9 in headless
  Chromium — `Enter` on attract starts the session; `Space` during WATCH shows the early nudge and
  does not commit the round; `Space` during NOW commits at the default pointer position `800,450`,
  is scored by distance to the centroid (402 px) and the HUD shows the committed score; 0 console
  or page errors.

## Files

| File | What it is |
| --- | --- |
| `prompt.md` | The exact task text passed to `junie --task` |
| `transcript.md` | The Junie session transcript (`<junie home>/sessions/session-261228-220237-mhei/transcript.md`), with one e-mail address redacted. It includes an intermediate static-check run that flagged that address in `docs/SUBMISSION_FINAL.md`; Junie re-applied the removal and the final run is 19/19 |
| `change.diff` | `git diff js/main.js` — the one change Junie made |
| `keyboard_probe.py` · `keyboard_probe_output.txt` | Owner's headless-Chromium verification of the new keyboard path |
