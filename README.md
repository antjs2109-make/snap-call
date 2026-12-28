# SNAP CALL

```bash
python3 -m http.server 8080          # 1) play: http://localhost:8080  (?mode=board = second display · ?seed=20270113 = identical demo)
python3 tests/run_all.py             # 2) verify all: static audit + 60 unit tests + 93 Playwright E2E checks
# 3) after a fresh clone: cd into this folder first — no install, no build step, no network needed
```

**A 30-second booth mini-game for the Cloud9 × JetBrains “Sky’s The Limit” Hackathon — Category 3: Event Mini Game.**

Enemies flash on a tactical map for half a second and vanish. Click where they were. Your score is how close you got.

**Play it now:** **https://antjs2109-make.github.io/snap-call/** (GitHub Pages) · **Code:** https://github.com/antjs2109-make/snap-call

> **Status (v1.1.0, 2026-12-21; re-verified 2026-12-23; published 2026-12-28):** playable end-to-end with zero dependencies, zero build and zero network calls.
> Verified in a real headless Chromium: **60/60 unit tests · 93/93 E2E checks · 19/19 static checks PASS · 0 console errors · 0 external requests**.
> Official re-check 2026-12-23 23:52 KST: deadline 2027-01-13 04:00 KST unchanged · 5,357 participants · $25,000 pool · Category 3: *“Rider is highly recommended”* · at least one JetBrains tool (IDE / Air / Junie) must be genuinely used — **JetBrains licence codes received 2026-12-25, both redeemed 2026-12-28; the JetBrains AI Coding Agent Junie (CLI 26.9.7, JetBrains AI Ultimate licence) ran headless on this repo on 2026-12-28 — `.junie/` holds the prompt, transcript, diff and probe (§8)**.
> Submission pack: [`docs/SUBMISSION.md`](docs/SUBMISSION.md) · **final Devpost copy: [`docs/SUBMISSION_FINAL.md`](docs/SUBMISSION_FINAL.md)** · demo video script: [`docs/DEMO_VIDEO_SCRIPT.md`](docs/DEMO_VIDEO_SCRIPT.md) · architecture image: [`docs/architecture.png`](docs/architecture.png) (`docs/architecture.svg`) · AI workflow story: [`AI_SHOWCASE.md`](AI_SHOWCASE.md) · Screenshots: `docs/shot*.png`.

---

## 1. Run it

No build step, no `npm install`, no framework. It is plain HTML + ES modules.

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

(Any static server works — `npx serve`, Nginx, GitHub Pages. ES modules need `http://`, not `file://`.)

| URL | What it opens |
| --- | --- |
| `http://localhost:8080/` | The game |
| `http://localhost:8080/?mode=board` | Second-display leaderboard for a booth monitor (polls `localStorage` every 2 s, live update) |
| `http://localhost:8080/?seed=20270113` | Deterministic rehearsal: the same six rounds on every run |

Booth setup: laptop on the game URL in full screen (F11), a second monitor or tablet on `?mode=board`, sound on. That is the whole installation.

Verify everything in one command (Python 3, Node 18+ for the unit suite, Playwright + Chromium for E2E):

```bash
python3 tests/run_all.py
```

---

## 2. The loop

```
ATTRACT  ──click / touch / Space──▶  6 ROUNDS (30 s)  ──▶  SCORE  ──▶  INITIALS  ──▶  TOP 10
   ▲                                                                                  │
   └──────────────── any click, PLAY AGAIN, or 15 s with no input on any screen ◀─────┘
```

| Screen | What happens | Why |
| --- | --- | --- |
| **Attract** | Logo, one-line rule, a self-playing demo with a ghost cursor, live local top 10, “CLICK OR TOUCH ANYWHERE TO PLAY” | Someone third in line learns the rule without being told |
| **Round** | `READY` (0.9 s) → `WATCH` (enemies flash 0.5–0.8 s) → `NOW` (call window 2.0–2.5 s) → feedback (1.0 s) | The only input is one click, after the flash |
| **Score** | Total, grade, `LOCAL BEST` / `NEW LOCAL BEST`, per-round chips, `BASE × 1.2 COMBO = TOTAL`; auto-advances in 3 s | Clear end state, no waiting for a host; the math is visible |
| **Initials** | 3 letters via on-screen keypad *or* keyboard (A–Z, Backspace, Enter), `SKIP` | No keyboard on a tablet; no confused player on a laptop |
| **Top 10** | Ranked list on this machine, the new run highlighted with a `NEW` badge, `PLAY AGAIN` (starts immediately) | The reason to play a second time |
| **Reset** | 15 s without input on any screen → clean attract; every waiting screen gets its own full 15 s window | The line never waits for a human |

Play loop: **~33 s** (30 s cap + reset). With initials entry a typical player is out in ~40 s, and a player who wanders off is capped by the 15 s idle reset — so 20 people clear the line in roughly 12–15 minutes.

---

## 3. Rules and scoring

A round shows **1–4 enemy silhouettes** inside one site (A, B, C or MID). They vanish. The player clicks once. The score is the **distance between the click and the group’s true centre of mass** — continuous, not pass/fail, which is what creates a score spread and makes the leaderboard worth beating.

| Click error (virtual px) | Tier | Points |
| --- | --- | --- |
| ≤ 40 | PERFECT | 1,000 |
| ≤ 80 | GREAT | 700 |
| ≤ 140 | GOOD | 400 |
| > 140 | OFF TARGET | 100 |
| no click in the window | MISSED | 0 |

The tier is decided by the **rounded** distance the screen shows (39.6 px displays as 40 px and is PERFECT).

Plus a **speed bonus**: `(call window − reaction time) × 0.08`, capped at **+200**.
Plus a **combo**: three rounds in a row at GREAT or better multiplies the session total × **1.2**. The HUD shows `STREAK 1/3 → 2/3 → COMBO ×1.2 ACTIVE` live, and the summary line spells out the combo math (`BASE <sum> × 1.2 COMBO = <total>`).

Maximum session = **8,486** — six PERFECT rounds with the fastest legal click give 1,200 + 1,200 (2.5 s window, +200 bonus cap) + 1,176 + 1,176 (2.2 s window, +176) + 1,160 + 1,160 (2.0 s window, +160) = 7,072 base × 1.2 combo = 8,486.4 → 8,486. Grades: `SNAP MASTER` 7,000 · `CLUTCH CALL` 5,500 · `SHARP CALL` 4,000 · `STEADY HAND` 2,500 · `WARMING UP`.

### Difficulty curve inside one run

| Round | Enemies | Flash | Call window |
| --- | --- | --- | --- |
| 1 | 1 | 0.8 s | 2.5 s |
| 2 | 2 | 0.7 s | 2.5 s |
| 3 | 2 | 0.6 s | 2.2 s |
| 4 | 3 | 0.6 s | 2.2 s |
| 5 | 3 | 0.5 s | 2.0 s |
| 6 | 4 | 0.5 s | 2.0 s |

A worst-case full session (slow clicks every round) takes 28.5 s, so all six rounds always fit inside the 30 s clock. Round 1 is a guaranteed success; round 6 is a genuine clutch. All numbers live in `js/config.js`.

---

## 4. Booth decisions (and the reasoning)

| Decision | Implementation | Why it matters at a booth |
| --- | --- | --- |
| **No tutorial** | First click anywhere starts the game and is *not* consumed as a shot; the attract demo teaches the rule | Anyone can play without a staff member |
| **One input** | Pointer events only — mouse, touch, pen | Works on a laptop, a tablet and a touchscreen kiosk |
| **Early click is a lesson, not a lost shot** | Clicking during READY/WATCH is ignored, never consumed, and shows a 0.9 s `TOO EARLY — WAIT UNTIL THEY VANISH` toast | Teaches timing without instructions |
| **Clean resets** | 15 s idle watchdog on every screen → attract; waiting screens restart the window on entry; `PLAY AGAIN` starts immediately | No “stuck on the score screen” moments |
| **Offline** | Zero network requests: fonts bundled and subsetted, all sound synthesised with Web Audio, leaderboard in `localStorage` | Booth Wi-Fi is not a dependency. Verified: 0 external requests |
| **Local leaderboard** | Top 10 with initials, sorted, persists across reloads; `?mode=board` second display updates live on `storage` and every 2 s | The category explicitly calls this a “massive plus” |
| **Sound optional** | Mute toggle (persisted) and `M` shortcut (outside initials), all cues are short synthesised tones; the game is fully readable muted | Booth noise, and some players hate noise |
| **Crash-resistant** | Every frame is a pure read of state; unknown state falls back to attract; no eval, no third-party code, no `setTimeout` chains | A frozen kiosk is a dead booth |
| **Colour-blind safe** | Orange enemies on teal, 4.5:1+ contrast, and enemies are **triangles** — shape, not only colour | Accessibility, and readable in bad booth light |
| **Keyboard + screen reader** | A–Z/Backspace/Enter for initials, focus-visible buttons, `aria-live` phase announcements, `prefers-reduced-motion` | Works without a mouse and with assistive tech |
| **Phone** | Portrait shows a rotate prompt; landscape runs the real 16:9 game | Judges will open the link on a phone |
| **Deterministic demo** | `?seed=<uint32>` replays the exact same six rounds | Rehearsal and video takes are reproducible |

### Originality

The map is an abstract grid (A / B / C + MID) made for this project. No Riot, VALORANT or Cloud9 artwork, names, icons or maps are used. Enemies are plain triangles. “Cloud9 × JetBrains” appears only as a text label describing the booth context.

---

## 5. What changed in v1.1.0 (upgrade pass)

- Fixed: `M` on the initials screen toggled mute instead of typing the letter M.
- Fixed: auto-advancing screens (summary → initials) inherited a stale idle timer; each waiting screen now gets a full 15 s window.
- Fixed: `PLAY AGAIN` returned to attract instead of starting a new session.
- Fixed: distance was rounded for display but not for the tier (40.4 px showed “40px · GREAT”).
- Fixed: the match clock could expire during feedback and still start another round.
- Fixed: canvas scale did not refresh on CSS-driven resizes (added `ResizeObserver`).
- Added: live streak/combo HUD, `LOCAL BEST` / `NEW LOCAL BEST` banner, combo math on the summary, early-click nudge, final-3-second ticks, `aria-live` announcements, `?seed=` deterministic mode.
- Tests: 60 Node unit tests, 93 Playwright E2E checks, 19 static integrity/offline/secrets checks — all in `python3 tests/run_all.py`.

---

## 6. How it is built

```
cloud9-snap-call/
├─ index.html               # screens + HUD + keypad markup
├─ css/style.css            # dark arcade theme, 16:9 stage, container queries
├─ js/
│  ├─ main.js               # boot, state machine, input, idle watchdog, demo, ?mode=board, ?seed=
│  ├─ config.js             # every tunable number (rounds, tiers, timings, grades)
│  ├─ game/
│  │  ├─ scoring.js         # pure: distance → tier, speed bonus, streak, combo, grade
│  │  ├─ session.js         # seeded round generation (enemy placement, centroids)
│  │  └─ rng.js             # mulberry32 seeded PRNG
│  ├─ render/
│  │  ├─ map.js             # abstract map geometry (sites, lanes)
│  │  └─ renderer.js        # canvas draw loop: map, enemies, ghosts, distance rings
│  ├─ audio/sfx.js          # Web Audio synth (no audio files)
│  ├─ store/
│  │  ├─ leaderboard.js     # top 10 in localStorage, sanitised on read, record flag
│  │  └─ settings.js        # mute preference
│  └─ ui/views.js           # leaderboard rows, score chips, initials keypad
├─ .junie/                  # JetBrains Junie CLI session evidence (prompt, transcript, diff, keyboard probe)
├─ fonts/                   # subsetted OFL faces + license
├─ docs/                    # screenshots + SUBMISSION.md (Devpost pack)
├─ tests/
│  ├─ unit.test.mjs         # 60 pure-logic tests (node --test)
│  ├─ static_checks.py      # syntax, ids/imports/CSS, offline audit, secrets/PII scan
│  ├─ playloop_test.py      # 93 real-browser E2E checks (Playwright + Chromium)
│  └─ run_all.py            # one command for all three suites
├─ LICENSE (MIT) · README.md · AI_SHOWCASE.md
```

**Two design choices worth naming**

1. **One virtual coordinate space (1600 × 900).** The canvas is scaled once per frame; clicks are converted back into virtual pixels. Distance scoring is therefore identical on a 13″ laptop and a 55″ booth display — a 40 px “PERFECT” means the same thing everywhere.
2. **Timing is read, not scheduled.** The state machine advances by comparing `performance.now()` against phase deadlines inside the render loop. No `setTimeout` chains, so a dropped frame can never leave the game stuck between phases, and a background tab cannot skip a flash.

**Cost:** ~2,050 lines of JS, ~990 lines of CSS, **247.5 KB shipped in total** (150 KB of that is the bundled fonts). One canvas, no images, no video, no dependencies.

---

## 7. Verification

```bash
python3 tests/run_all.py        # static audit → unit tests → Playwright E2E
```

The suites drive the real game with real mouse, keyboard and touch events and assert:

| Check | Result |
| --- | --- |
| Static integrity: JS syntax (11 modules), 37 DOM ids, 17 imports, 5 CSS assets | pass |
| Offline audit: 0 external URLs in runtime HTML/CSS/JS | pass |
| Secrets / PII scan: 12 patterns × text files | 0 hits |
| Unit tests: tier boundaries, speed bonus, combo, grades, 28.5 s budget, seeded generation, leaderboard sanitise/top-10/ties/corrupt storage | **60/60 pass** |
| E2E: attract → early-click nudge → first click starts (not consumed) → 6 rounds scored by distance | pass |
| E2E: live combo HUD, `BASE × 1.2 = TOTAL` summary, chips sum to base, `LOCAL BEST` banner | pass |
| E2E: initials by keypad (`ABC`) and keyboard (`MOM`, including the `M` fix, Backspace, Enter) | pass |
| E2E: new entry ranked + highlighted; 12 seeded → top 10 kept, best first | pass |
| E2E: 15 s idle reset; full 15 s window on every waiting screen (incl. after a 30 s no-click run) | pass |
| E2E: `PLAY AGAIN` starts directly; all-timeout session = 0 pts / WARMING UP / `—` chips; `SKIP` saves nothing | pass |
| E2E: reload persistence; `M` key and button mute toggle persist | pass |
| E2E: `?seed=20270113` replays identical rounds; layout boxes never overflow | pass |
| E2E: scoring exact after resize to 1100 × 690 (0 px error) | pass |
| E2E: `?mode=board` top 10, live update to a new `ZZZ 9,999` row, empty-state message | pass |
| E2E: portrait phone rotate prompt; landscape 16:9 stage; touch starts; portrait board never rotates | pass |
| Console errors / uncaught page errors | **0 / 0** |
| External network requests | **0** (126 same-origin requests) |
| **Totals** | **19 static · 60 unit · 93 E2E — all passing** |

Screenshots (1600 × 900, from the run above; seeded with 8 demo scores so the board looks used — a fresh install starts with “NO SCORES YET — BE THE FIRST”):

| File | Screen |
| --- | --- |
| `docs/shot1_attract.png` | Attract mode with the local top 10 |
| `docs/shot2_play.png` | Mid-flash (round 4, three enemies), live combo HUD |
| `docs/shot3_result.png` | Score screen: total, grade, `LOCAL BEST 8,120`, per-round chips, `BASE × 1.2 COMBO = TOTAL` |
| `docs/shot4_board.png` | Leaderboard with the new entry highlighted |
| `docs/shot5_initials.png` | Initials keypad |
| `docs/shot6_board_mode.png` | Second display (`?mode=board`) |
| `docs/shot7_mobile_portrait.png` / `_landscape.png` | Phone states |

---

## 8. Known limits / next steps

- **Cold offline reload** needs a service worker (currently: no network calls at all, but the page must be served from somewhere; a booth laptop runs a local server). A `file://` double-click is not supported because ES modules require `http://`.
- **Leaderboard storage** is `localStorage` (top 10). IndexedDB + JSON export/import remains a straightforward upgrade if the booth wants history across days.
- **Sound** is deliberately minimal. A recorded ambience loop would need a licensed asset — the current version needs none.
- **Desktop build** (Tauri + Rider) is a stretch goal, not implemented.
- **Language** is English-first with a Korean line on the attract and portrait screens; a full KO/EN toggle is not implemented.
- **JetBrains tool use** (submission requirement, Stage 1 pass/fail) — **done 2026-12-28.** The JetBrains tool used is the **JetBrains AI Coding Agent Junie** (Junie CLI 26.9.7, `@jetbrains/junie`, Node 22), run non-interactively on this repository under the hackathon’s JetBrains AI Ultimate licence (both codes redeemed 2026-12-28: All Products Pack, then AI Ultimate; active through 2027-02-28). One headless session (`session-261228-220237-mhei`, 2026-12-28 22:02–22:05 KST) found a keyboard-accessibility gap in the play rounds and fixed it in `js/main.js` (`onKeyDown`, +14 lines: Space/Enter now nudges during the flash like a click and commits a call during NOW at the pointer position). Prompt, full transcript, diff and the 9/9 headless-Chromium keyboard probe are in [`.junie/`](.junie/README.md). No GUI JetBrains IDE (Rider/WebStorm) ran in this sandbox, so `.idea/` and IDE screenshots do not exist and are not claimed. See `docs/SUBMISSION_FINAL.md` Field 6 and `AI_SHOWCASE.md` §5.
- **Public publish / demo video / Devpost submission:** the repository is public and the game is live on GitHub Pages (2026-12-28); the demo video and the Devpost submission are still pending. See `docs/SUBMISSION.md` §10.

---

## 9. Fonts and license

Bundled and subsetted to keep the game self-contained: **Liberation Sans**, **Liberation Mono** (SIL Open Font License 1.1) and a 5 KB Korean subset of **Noto Sans CJK KR** (OFL). License text: `fonts/LICENSE-OFL.txt`. Project license: MIT (`LICENSE`).

---

## 10. Submission documents

- [`docs/SUBMISSION.md`](docs/SUBMISSION.md) — Devpost copy blocks, architecture, methodology, tooling status, 3-minute demo script, checklist, security statement.
- [`docs/SUBMISSION_FINAL.md`](docs/SUBMISSION_FINAL.md) — final, paste-ready Devpost copy for every form field (project name, pitch, text description, built with, links, methodology, tooling explanation, category, bonus) and the pre-submission gate.
- [`docs/DEMO_VIDEO_SCRIPT.md`](docs/DEMO_VIDEO_SCRIPT.md) — 2:52 demo video script (≤ 3 min), shot list, upload metadata.
- [`docs/architecture.svg`](docs/architecture.svg) / [`docs/architecture.png`](docs/architecture.png) — one-image architecture summary.
- [`AI_SHOWCASE.md`](AI_SHOWCASE.md) — Best AI-Powered Workflow Story case study ($1,000 bonus entry).
