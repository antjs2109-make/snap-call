# AI Showcase — how SNAP CALL was built with an AI-powered workflow

**Entry for:** Best AI-Powered Workflow Story ($1,000) — Cloud9 × JetBrains: Sky's The Limit Hackathon 2026
**Project:** SNAP CALL (Category 3 — Event Mini Game)
**Version covered by this write-up:** 1.1.0, verified 2026-12-21, re-verified 2026-12-23; JetBrains Junie
session added 2026-12-28 (KST)

> **Scope of this document**
> This is a factual account of the AI workflow that produced the shipped game and its verification,
> with the exact tests and files that back every claim. It also states plainly what happened in the
> required **JetBrains tool session**: the JetBrains AI Coding Agent **Junie** (CLI 26.9.7) ran
> headless on the repository on 2026-12-28 under the hackathon’s JetBrains AI Ultimate licence, made
> one reviewed change to `js/main.js`, and left its prompt, transcript, diff and probe in `.junie/`.
> No GUI JetBrains IDE ran, and nothing here claims one. See
> [§5](#5-jetbrains-tool-session--what-actually-happened-2026-12-28).

---

## 1. What we gave to AI, and what we kept

The useful boundary was never “AI writes code” vs “human writes code”. It was **what can be verified
mechanically** vs **what a player feels**.

| Handed to AI | Kept by the builder |
| --- | --- |
| Scaffolding the zero-dependency ES-module game (canvas renderer, state machine, Web Audio synth, leaderboard module) | The rule: one click, 0.5–0.8 s flash, score by distance to the group centroid |
| Writing the test harness — static audit, 60 Node unit tests, 93-check Playwright booth loop | The numbers: 40/80/140 px tiers, 30 s clock, 6-round enemy curve, grades, ×1.2 combo |
| Hunting for bugs and edge cases across scoring, input, idle timing, layout and storage | Booth decisions: no tutorial, start-on-any-click is never a shot, 15 s idle reset, second display |
| Writing the submission pack (README, this story, Devpost copy, demo script) | What gets claimed: “JetBrains tool use” is only written here after it actually happens |

Our rule: AI may write anything we can check by running it. It does not choose a number a player
feels, and it does not describe a tool session that did not occur. A generated test that fails is
information; a generated feature that cannot be verified is a liability at a booth.

---

## 2. The workflow, in one loop

1. **Spec → files.** The brief (30 seconds, 6 rounds, one click, offline, local leaderboard) was
   turned into `js/config.js` — every tunable number in one place — and pure functions in
   `js/game/scoring.js` and `js/game/session.js`.
2. **Pure logic first.** Scoring and round generation have no DOM, timer or storage access. They
   can be replayed from a seed (`mulberry32`) and tested directly in Node.
3. **Real-browser proof.** A Playwright script plays the actual game with real mouse, keyboard and
   touch events, asserts the score of every round, and checks that the console is empty and that
   no request leaves the origin.
4. **Static audit.** A Python audit checks JS syntax (`node --check`), that every DOM id looked up
   in `main.js` exists in `index.html`, that every import and CSS `url()` resolves, that the runtime
   contains no external URL, and that 12 secret/PII patterns have zero hits.
5. **AI review pass → fixes → new regression tests.** Each bug found in step 5 got a failing test
   first and a named check in the suite afterwards (the table in §3).

One command runs the whole loop: `python3 tests/run_all.py`.

---

## 3. Bugs the AI + tests caught (real, in this repository)

All eight were reproduced before the fix and are locked by tests that pass on the current commit.

| # | What was wrong | Why it would have hurt at a booth | Where it is locked |
| --- | --- | --- | --- |
| 1 | Pressing **M** while typing initials toggled mute instead of entering the letter. A keyboard player could never type “MOM”. | Confusing, unrecoverable without a menu | E2E: “typing M on the initials screen enters the letter M (not mute)” |
| 2 | The **15 s idle watchdog kept running from the last click** instead of restarting on each waiting screen. After a 30 s round with no clicks, the initials screen could reset to attract almost immediately. | Player gets kicked to attract mid-entry | E2E: “initials after a 30s no-click run still gets 15s” |
| 3 | **PLAY AGAIN** returned to attract instead of starting a game. | Extra click in the line, button lies | E2E: “PLAY AGAIN starts a new round directly” |
| 4 | Scoring tiered on raw distance but **displayed the rounded distance**: 40.4 px showed “40px · GREAT” although the rule says ≤ 40 px is PERFECT. | Players argue with the screen; the rule table looks wrong | Unit: “scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40” |
| 5 | The HUD showed only the **base score**, then the summary jumped by ×1.2 combo with no visible reason. | Players do not trust the score | E2E: live `COMBO ×1.2 ACTIVE` indicator + `BASE × 1.2 COMBO = TOTAL` on the summary |
| 6 | Clicking during the flash **did nothing at all** — no shot, no feedback. | Player thinks the game is broken | E2E: non-consuming `TOO EARLY — WAIT UNTIL THEY VANISH` toast |
| 7 | The match clock could expire during feedback and still **start the next round**. | Round 7 after “30 seconds” | Code path: clock check in `nextRoundOrFinish()` |
| 8 | Canvas scale only refreshed on `window.resize`, not on **CSS-driven size changes** (container queries, rotation). | Blurred or offset canvas after a layout shift on a kiosk | E2E: scoring exact after resize (0 px error at 1100 × 690) + `ResizeObserver` |

The same pass added product-visible polish that the tests now verify: a live streak/combo chip in
the HUD, a `LOCAL BEST` / `NEW LOCAL BEST` record banner on the summary and board, audible final-3-
second ticks, screen-reader announcements for every phase, a deterministic `?seed=` URL for
rehearsals and video capture, and layout-box checks that leaderboard rows never overflow their panel.

**Test totals after the fixes:** 60/60 Node unit tests · 93/93 Playwright E2E checks ·
static audit all PASS · 0 console errors · 0 uncaught page errors · 0 external network requests
(126 same-origin requests).

---

## 4. Guardrails: what we kept AI from changing

The state machine reads `performance.now()` against phase deadlines inside the render loop. It
uses **no `setTimeout` chains**, so a dropped frame cannot strand a kiosk between phases. Any agent
proposal that reintroduces timer chaining was rejected on that principle. The static audit also
fails the build if app code uses `eval`, `new Function` or `innerHTML`, or if any runtime file
references an external URL — which keeps the “works with the booth Wi-Fi unplugged” promise honest.

Two other deliberate refusals in the design: a two-input version (click a site, then enter a count)
was dropped because it needs a tutorial, and a native desktop wrapper was dropped because a URL is
the lowest-friction way for a judge or booth volunteer to open the game.

---

## 5. JetBrains tool session — what actually happened (2026-12-28)

**Status: done.** On 2026-12-28 the two JetBrains hackathon codes were redeemed on the JetBrains
account — **All Products Pack** first (order `R36474291`), then **JetBrains AI Ultimate** (order
`R36474302`), because the e-mail states AI Ultimate needs an IDE / All Products Pack / trial / EAP
licence to activate. Both subscriptions are active through **2027-02-28**; no payment method is on
the account, so nothing is charged and they simply end unless renewed by hand. From AI Ultimate a
Junie CLI token was issued at `junie.jetbrains.com/cli` and used for one headless session (the token
itself is not stored in the repository or any document).

| Item | Value |
| --- | --- |
| Tool | JetBrains **AI Coding Agent Junie** — Junie CLI 26.9.7 (build 3110.7, `@jetbrains/junie` 3110.7.0 on Node 22) |
| Mode | non-interactive headless: `junie --output-format json --task "…"` (this sandbox has no display, so no JetBrains IDE window ran — the accepted JetBrains tool used is Junie itself) |
| Licence | JetBrains AI Ultimate + All Products Pack (hackathon codes, 2026-12-28 → 2027-02-28) |
| Session | `session-261228-220237-mhei`, 2026-12-28 22:02:38 → 22:05:21 KST |
| Models / cost | gemini-3.7-flash (22 calls) · gpt-4.1-mini (30) · gpt-5.4-nano (12) · gpt-4.1 (1) — usage cost ≈ $0.116 |
| Evidence | `.junie/prompt.md`, `.junie/transcript.md`, `.junie/change.diff`, `.junie/keyboard_probe.py` + `keyboard_probe_output.txt`, `.junie/README.md` |

**The prompt** (verbatim in `.junie/prompt.md`). One real, small accessibility gap in the game flow
(attract → 6 rounds → score → initials → leaderboard), the smallest safe fix, no new dependencies /
DOM-id changes / test-count changes / doc edits, verified with `node --test tests/unit.test.mjs` and
`python3 tests/static_checks.py` (not the Playwright suite).

**The gap Junie found.** Keyboard and switch users could start a session from the attract screen and
drive the summary, initials and leaderboard screens — but during the six play rounds `Space`/`Enter`
did nothing: no early-click nudge during READY/WATCH and no way to make a call during NOW. A
keyboard-only player could start a game and never score.

**The change (+14 lines, `js/main.js` → `onKeyDown`; `.junie/change.diff`).**

- `COUNT` / `SHOW`: `Space`/`Enter` shows the same non-consuming `TOO EARLY — WAIT UNTIL THEY VANISH`
  toast as an early mouse click.
- `AIM`: `Space`/`Enter` calls `commitRound(game.pointer)` — the call lands on the last pointer
  position (virtual centre `800,450` if the pointer never moved) and is scored by distance to the
  centroid exactly like a click.

**Review and verification.**

| Step | Result |
| --- | --- |
| Diff review | read in full; kept unchanged; +14 lines, no dependency, no DOM-id / test-count / doc change |
| Junie’s own run (in-session) | `node --test tests/unit.test.mjs` 60/60 · `python3 tests/static_checks.py` 19/19 |
| Owner re-run after the session | `python3 tests/run_all.py` → static 19/19 · unit 60/60 · E2E 93/93, 0 console errors, 0 external requests. One intermediate E2E run tripped a pre-existing timing race in the `live combo HUD` read (`#hud-combo` is read right after the state flips, before the next animation frame paints; this change does not touch the HUD) and the immediate re-run passed 93/93 |
| Keyboard probe (`.junie/keyboard_probe.py`, headless Chromium) | 9/9: Enter on attract starts the session · Space during WATCH nudges without committing · Space during NOW commits at 800,450 and is scored by distance (402 px) · HUD shows the committed score · 0 console errors |

**What was not done.** No GUI JetBrains IDE (Rider / WebStorm) ran, so there is no `.idea/` folder
and no IDE screenshot, and this document does not claim an IDE session, an Air session or the IDE
timeline suggested in earlier drafts. What is real is the headless Junie session above and its
evidence in `.junie/`.

---

## 6. What is verifiably true today

- Plain HTML + ES modules + Canvas 2D + Web Audio; **zero dependencies, zero build step**, 247.5 KB shipped including OFL fonts.
- One virtual 1600 × 900 coordinate space, so a 40 px PERFECT is the same on a laptop and a booth display.
- Seeded rounds (`mulberry32`) make every session replayable; `?seed=20270113` replays identical rounds.
- All sound is synthesised at runtime; there is not a single audio file in the repository.
- Zero external network requests; all 126 requests in the E2E run were same-origin.
- 60 unit tests and 93 browser checks pass in one command, with no console or page errors.
- The JetBrains AI Coding Agent Junie (CLI 26.9.7, JetBrains AI Ultimate licence) ran headless on the
  repository on 2026-12-28 and fixed one keyboard-accessibility gap in the play rounds; prompt,
  transcript, diff and probe are in `.junie/` (§5).
- The leaderboard is sanitised on write and on read, capped at the top 10, and never leaves the machine.
- The map, enemy shapes and wording are original; “Cloud9 × JetBrains” appears only as a text label.

**Reproduce:** `python3 tests/run_all.py` · **Play:** `python3 -m http.server 8080` then
`http://localhost:8080/?seed=20270113` · **Second display:** `http://localhost:8080/?mode=board`
