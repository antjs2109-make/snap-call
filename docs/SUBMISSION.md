# SNAP CALL — Devpost Submission Pack

**Hackathon:** Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 (Devpost)
**Category:** Category 3 — Event Mini Game
**Bonus target:** Best AI-Powered Workflow Story ($1,000)
**Deadline:** 2027-01-12 11:00 PT = **2027-01-13 04:00 KST**
**Project folder:** `work/cloud9-snap-call/` (repository root once published)
**Project version:** 1.1.0
**Official re-check (2026-12-23 23:52 KST):** deadline, eligibility (Korean residents eligible; age of majority) and free entry unchanged · judging 2027-01-27 ~ 2027-02-03 (PT) · winners on or around 2027-02-08 · **5,357 participants** on the Devpost page · $25,000 in cash · each category 1st prize now also includes a 1-year GRID Premium Media Package (LoL + VALORANT) · Category 3 note: *“Rider is highly recommended for game development.”* · **JetBrains tool rule:** at least one JetBrains tool (a JetBrains IDE such as IntelliJ IDEA, PyCharm, WebStorm, Rider or DataGrip · JetBrains Air · AI Coding Agent Junie) must be genuinely used; other editors may be used alongside; AI coding agents (Junie, Codex, Claude via Air) are explicitly welcomed · each eligible registrant receives 1 All Products Pack code + 1 AI Ultimate code by email within 5 business days of registering, while supplies last (student licences cannot unlock AI Ultimate) · all submission materials in English; the project is new (built December 2026, after the 2026-11-17 submission-period start)

> **Status at a glance**
> The game, the test suite and this pack are complete and verified locally. Two
> things can only be done by the account owner and are **not done yet**:
> (1) the required JetBrains tool session (WebStorm / Junie / JetBrains Air) and
> its evidence, and (2) public publishing (GitHub push, demo video, Devpost form).
> Every user-side step is listed in [§10 Checklist](#10-submission-checklist).

---

## 1. Submission snapshot

| Field | Value |
| --- | --- |
| Project name | **SNAP CALL** |
| Tagline | See it. Call it. Click it. |
| Category | Category 3 — Event Mini Game |
| Session length | 30 seconds, 6 rounds, 1 click per round |
| Tech | Vanilla HTML + ES modules + Canvas 2D + Web Audio, **zero dependencies, zero build** |
| Runs offline | Yes — 0 external network requests; fonts bundled under OFL |
| Storage | `localStorage` (top 10 leaderboard, sound preference) |
| Second display | `/?mode=board` — live local leaderboard for a booth monitor |
| Reproducible demo | `/?seed=20270113` — identical six rounds every run |
| License | MIT (`LICENSE`) |
| Repository | *to be published by the owner after approval* |
| Live URL | *to be published (GitHub Pages / any static host) after approval* |
| Demo video | *to be recorded (< 3 min, public YouTube) — script in §8* |

### Elevator pitch (paste into Devpost)

> A 30-second booth mini-game: enemies flash on a tactical map for half a second, then vanish. Click where they were. Your score is how close you got.

### Text description (paste into Devpost)

> SNAP CALL is a fast booth mini-game built for a Cloud9 event. Each round shows one to four enemy silhouettes on an abstract tactical map for 0.5–0.8 seconds. When they disappear, the player clicks once where the group was. The score is the distance between the click and the group's true centre of mass, plus a reaction-speed bonus. Six rounds, thirty seconds, then a score screen, three-letter initials, and a local leaderboard.
>
> Booth features: an attract screen with a self-playing demo, start on any touch, a timed nudge for early clicks, a live combo indicator, automatic 15-second idle reset, a second-display leaderboard (`?mode=board`) that updates live, offline storage, keyboard or on-screen initials entry, colour-blind safe shapes and palette, and a deterministic `?seed=` mode for rehearsals and video capture. There is no backend and no network requirement; the whole game ships as static files.

### Built with (paste into Devpost)

`html5-canvas`, `javascript`, `es-modules`, `web-audio-api`, `localstorage`, `css-container-queries`, `playwright`, `node-test` *(add the JetBrains tools actually used before submitting — see §7)*

---

## 2. What the judges asked for (Category 3) → where it is answered

| Official ask (Submission Specifics) | SNAP CALL answer | Evidence |
| --- | --- | --- |
| Quick session, ideally **under 3 minutes**, high replayability | 30 s clock, 6 rounds, ~40 s including initials; instant restart | `js/config.js`, E2E "session total is built from 6 rounds" |
| **Intuitive & accessible**, no tutorial, mouse-only point-and-click | One input: click / touch after the flash. First click starts the game and is never consumed as a shot. The attract demo teaches the rule silently | `js/main.js` input handler, E2E "first click starts the session" |
| Showcase a **useful gamer skill** | Count-and-locate memory: where were 1–4 contacts at a glance — the same load as calling rotations | Difficulty curve in `js/config.js`, README §3 |
| **Booth-ready**: clean resets, responsive in sustained use | 15 s idle watchdog on every screen, auto-advance summary, `PLAY AGAIN` starts immediately, state machine is a pure clock read (no `setTimeout` chains) | E2E idle-reset checks, "PLAY AGAIN starts a new round directly" |
| **Local live leaderboard** on a second monitor, **without Wi-Fi** ("massive plus") | Top 10 in `localStorage`, `?mode=board` second display polls every 2 s and flashes a fresh entry | E2E "second display updates live…", "zero external requests" |
| Complete loop: **start → play → clear ending/score** | ATTRACT → READY → WATCH → NOW → feedback → SUMMARY → INITIALS → BOARD → reset | E2E "attract → … → board" full pass |
| Originality / Riot IP policy | Original abstract grid map (A/B/C + MID), plain triangle enemies, no Riot/Cloud9 artwork, names or logos | `js/render/map.js`, README §4 |

---

## 3. Feature list (v1.1.0)

- **30-second, 6-round loop** — READY (0.9 s) → WATCH (0.5–0.8 s) → NOW (2.0–2.5 s) → feedback (1.0 s).
- **Continuous distance scoring** — ≤40 px PERFECT 1,000 · ≤80 GREAT 700 · ≤140 GOOD 400 · else OFF TARGET 100 · timeout 0; speed bonus `(window − reaction) × 0.08` capped +200 (so the ceiling is 1,200 / 1,200 / 1,176 / 1,176 / 1,160 / 1,160 across the six windows); three GREAT+ rounds in a row multiply the session total ×1.2 (max 7,072 × 1.2 = 8,486).
- **Tier on the rounded number you see** — 39.6 px shows as 40 px and is PERFECT; the displayed value is always the value that decided the tier.
- **Live combo HUD** — `STREAK n/3` then `COMBO ×1.2 ACTIVE`, so the ×1.2 at the summary is never a surprise; the summary shows `BASE × 1.2 COMBO = TOTAL`.
- **Local-best banner** — the summary shows `LOCAL BEST 8,120` or `NEW LOCAL BEST`, and the board sub-line adds `NEW LOCAL BEST` when the run beat every score on the machine.
- **Early-click nudge** — clicking during READY/WATCH is never consumed; a short `TOO EARLY — WAIT UNTIL THEY VANISH` toast teaches timing without a tutorial.
- **Attract mode** — self-playing ghost cursor with a live local top 10; starts on any click, touch, Space or Enter.
- **Initials entry** — 26-letter arcade keypad or physical keyboard (A–Z, Backspace, Enter), SKIP, full 15 s idle window on both screens.
- **Clean resets** — 15 s without input on any screen returns to attract; every waiting screen gets its own full 15 s window even after an auto-advance; `PLAY AGAIN` starts a new session immediately.
- **Second display** — `?mode=board` renders the top 10 full-screen, refreshes live from the same-origin `localStorage`, flashes a fresh top entry, and shows a waiting message on an empty board.
- **Offline by construction** — no CDN, no fonts fetch, no audio files; every sound is synthesised with Web Audio and every glyph is bundled.
- **Accessibility** — enemy triangles are shape-coded as well as colour-coded, high-contrast palette, focus-visible buttons, `aria-live` phase announcements, `prefers-reduced-motion` support, portrait phone rotate prompt.
- **Deterministic rehearsal** — `?seed=<uint32>` replays the exact same six rounds (used by the test suite and the demo video).
- **Final-seconds tick** — the last 3 seconds of the match clock tick audibly; the HUD clock turns orange below 8 s.

---

## 4. Architecture

```
                         ┌─────────────────────────────────────────────┐
   index.html ──────────▶│ js/main.js  (state machine + input + HUD)   │
   css/style.css         │  ATTRACT → COUNT → SHOW → AIM → FEEDBACK    │
   fonts/ (OFL subset)   │  → SUMMARY → INITIALS → BOARD → ATTRACT     │
                         └───────┬───────────────┬──────────────┬──────┘
                                 │               │              │
                    ┌────────────▼───┐   ┌───────▼───────┐  ┌───▼──────────────┐
                    │ js/game/       │   │ js/render/    │  │ js/store/        │
                    │  session.js    │   │  renderer.js  │  │  leaderboard.js  │
                    │  scoring.js    │   │  map.js       │  │  settings.js     │
                    │  rng.js        │   │               │  │  (localStorage)  │
                    └────────┬───────┘   └───────────────┘  └──────────────────┘
                             │
                    js/audio/sfx.js (Web Audio synth)   js/ui/views.js (DOM views)

   second display:  index.html?mode=board → bootBoardMode() reads the same localStorage every 2 s
```

**Design choices worth naming**

1. **One virtual coordinate space (1600 × 900).** The canvas is scaled once per frame and pointer
   coordinates are mapped back into virtual pixels, so a 40 px PERFECT means the same thing on a
   13″ laptop and a 55″ booth display. The E2E suite re-checks scoring after a resize to 1100 × 690.
2. **Timing is read, not scheduled.** Every phase advances by comparing `performance.now()` with a
   deadline inside the render loop. No `setTimeout` chains, so a dropped frame cannot leave a kiosk
   stuck between phases.
3. **Pure rules.** `scoring.js` and `session.js` have no DOM, timer or storage access. They are
   tested directly in Node (60 unit tests) and through the browser (93 E2E checks).
4. **Seeded rounds.** `mulberry32` makes a session reproducible from a single integer seed; the
   `?seed=` URL parameter exposes it for rehearsals and video capture.
5. **One source of truth for state in the DOM.** All screen nodes are toggled from one state setter,
   which also resets the per-screen idle window and announces the phase to screen readers.

### Files

| Path | Role |
| --- | --- |
| `index.html` | Screens, HUD, keypad, second-display markup |
| `css/style.css` | Dark arcade theme, 16:9 stage, container-query scaling |
| `js/main.js` | Boot, state machine, input, idle watchdog, demo, `?mode=board`, `?seed=` |
| `js/config.js` | Every tunable number (rounds, tiers, timings, grades, storage keys) |
| `js/game/scoring.js` | Pure: distance → tier, speed bonus, streak, combo, grade |
| `js/game/session.js` | Seeded round generation (enemy placement, centroid) |
| `js/game/rng.js` | `mulberry32` seeded PRNG and helpers |
| `js/render/map.js` | Abstract map geometry (zones, lanes) |
| `js/render/renderer.js` | Canvas draw loop: map, enemies, ghosts, distance rings |
| `js/audio/sfx.js` | Web Audio synthesis (no audio files) |
| `js/store/leaderboard.js` | Top 10 in `localStorage`, sanitised on read, record flag |
| `js/store/settings.js` | Mute preference |
| `js/ui/views.js` | Leaderboard rows, score chips, initials slots, keypad |
| `tests/unit.test.mjs` | 60 pure-logic tests (`node --test`) |
| `tests/static_checks.py` | Syntax, ID/import/CSS integrity, offline audit, secrets/PII scan |
| `tests/playloop_test.py` | 93 real-browser E2E checks (Playwright + headless Chromium) |
| `tests/run_all.py` | One command for all three suites |
| `docs/*.png` | Screenshots captured by the E2E run |
| `docs/SUBMISSION.md` | This pack |

---

## 5. Verification — what was actually run

Run everything with one command from the repository root:

```bash
python3 tests/run_all.py
```

Or individually:

```bash
python3 tests/static_checks.py           # static audit
node --test tests/unit.test.mjs          # pure logic (Node 18+)
python3 tests/playloop_test.py           # real browser (Playwright + Chromium)
```

**Measured results (2026-12-21, KST; re-run 2026-12-23, KST — identical: 19/19 static · 60/60 unit · 93/93 E2E)**

| Suite | Result |
| --- | --- |
| Static integrity · offline · secrets/PII audit | **19/19 PASS** |
| Unit tests (`node --test`, Node v22.14.0) | **60/60 PASS** |
| E2E (Playwright + Chromium, real mouse / keyboard / touch) | **93/93 PASS** |
| Console errors / uncaught page errors | **0 / 0** |
| External network requests | **0** (126 same-origin requests: html, css, js, fonts) |
| Shipped runtime size | **247.5 KB** (html + css + js + fonts) |

**Bug fixes verified by new tests in this build** (all reproduced before fixing)

| Bug | Symptom | Fix | Test that locks it |
| --- | --- | --- | --- |
| `m` key in initials | Typing “MOM” on a keyboard toggled mute and could never enter M | Mute shortcut only outside the initials screen | E2E "typing M on the initials screen enters the letter M (not mute)" |
| Short idle window after auto-advance | Summary → initials had no click, so the 15 s watchdog was already counting; after a 30 s no-click session it could reset immediately | Waiting screens (summary / initials / board) reset the idle timer on entry | E2E "initials after a 30s no-click run still gets 15s" |
| `PLAY AGAIN` did not play again | It returned to attract, forcing a second click | Button starts a new session directly | E2E "PLAY AGAIN starts a new round directly" |
| Rounding vs tier mismatch | 40.4 px displayed “40px · GREAT” while the table says ≤40 is PERFECT | Tier is computed from the rounded distance that is displayed | Unit "scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40" |
| HUD vs summary score gap | HUD stopped at the base score, summary jumped by ×1.2 with no visible cause | Live streak/combo indicator in the HUD + `BASE × 1.2 = TOTAL` on the summary | E2E "live HUD shows the combo activating…", "summary explains the combo math" |
| Early click had no feedback | Clicking during WATCH silently did nothing | Non-consuming nudge toast | E2E "early click during WATCH is ignored…" |
| Clock expiry during feedback | A new round could start after the 30 s clock hit 0 | Check the clock before starting the next round | Code path in `nextRoundOrFinish()` |
| Resize without a window event | CSS-driven size changes (container queries) did not refresh canvas scale | `ResizeObserver` on the canvas | E2E resize check (0 px error at 1100 × 690) |

**Screenshots** (1600 × 900, from the E2E run, seeded with demo scores so the board looks used):

`docs/shot1_attract.png` · `docs/shot2_play.png` · `docs/shot3_result.png` · `docs/shot4_board.png` · `docs/shot5_initials.png` · `docs/shot6_board_mode.png` · `docs/shot7_mobile_portrait.png` · `docs/shot7_mobile_landscape.png`

---

## 6. Methodology write-up (paste into Devpost)

> The category asks for four things: a session under three minutes, no tutorial, clean resets between players, and a local leaderboard that works without Wi-Fi. We designed backwards from those.
>
> Thirty seconds of play leaves room for a line to move. One input — a click — removes the need for instructions; the attract mode teaches the rule before a player touches the screen. Continuous distance scoring, rather than pass/fail, spreads players across a real score range, which is what makes a leaderboard worth beating and makes people play again. Round one is a guaranteed success (one enemy, 0.8 s); round six is a genuine clutch (four enemies, 0.5 s), so a first-time player succeeds once before it gets hard.
>
> Booth reliability is a feature, not plumbing. Every screen returns to attract after 15 seconds without input; the score screen advances itself; the initials pad works with a finger or a keyboard; a second screen on `?mode=board` shows the top ten live and flashes a new top score. Every asset is local and the game is a static page, because booth Wi-Fi should not be a dependency. The whole state machine reads the clock instead of scheduling timers, so a dropped frame cannot leave the kiosk stuck between phases.
>
> We rejected two designs: a two-input version (click a site, then enter a count) because it needs a tutorial, and a native desktop wrapper because a URL is the lowest-friction way for a judge or a booth volunteer to open the game.

---

## 7. Tooling explanation — **owner action required**

> **Honest status (2026-12-23):** SNAP CALL was built and verified in a headless sandbox outside JetBrains
> IDEs. **No JetBrains tool has been used yet.** The hackathon rules require at least one JetBrains tool
> (JetBrains IDE, Air or Junie) to have been genuinely used — Stage 1 is a pass/fail check on this, and the
> Technological Implementation criterion asks *how thoroughly and skillfully* JetBrains tools were used.
> Do not submit this section, or the bonus link, until the session below has actually happened.

**Getting the tools (2026-12-23 rule check):** the JetBrains codes are not sold separately — join the
hackathon on Devpost first; 1 All Products Pack code and 1 AI Ultimate code are emailed within
**5 business days** of registering, while supplies last (student licences cannot unlock AI Ultimate;
AI Ultimate needs an IDE licence, All Products Pack, trial or EAP to activate). Register by about
2027-01-05 to leave time for the codes to arrive and the session to happen before the deadline.

What that session needs to produce (all of it is straightforward because the project is plain files):

1. Open `work/cloud9-snap-call/` in **Rider** (the organisers' recommendation for Category 3; it
   edits HTML/JS and runs Node/Python tests fine) or **WebStorm** (the natural fit for this JS
   project) or another JetBrains IDE, using the licence from Devpost registration. Commit `.idea/`
   (run configurations for the Python test files and `node --test`).
2. Use **Junie** for one real, reviewable change — good candidates: add a unit test for a new scoring
   rule, or port `js/game/scoring.js` to TypeScript and run the unit tests. Commit `.junie/` and
   record the prompt and the diff.
3. Use **JetBrains Air** (or Junie's diff view in the IDE) to review and, if warranted, revert part of
   an agent change. Keep a screenshot of the review.
4. Fill the paragraph below with **only what actually happened** and replace this whole section with it:

> *Tooling explanation (template — replace, do not submit as-is):* “<Rider or WebStorm> was the primary
> IDE for editing and debugging the game and for running the test suites; Junie was used for <exact task>
> and its diff was reviewed in <Air / IDE> before merging; the `.idea`, `.junie` and `.air` folders are
> committed as evidence.”

---

## 8. Demo video script (under 3 minutes, public YouTube)

Use `http://localhost:8080/?seed=20270113` so the six rounds are identical on every take.
Record 1600 × 900 or 1920 × 1080; keep the real score visible; do not cut the scoring moment.
The Official Rules say the video *“should be less than three (3) minutes”*, so the timings below
finish at **2:52** — leave the last seconds as headroom.

| Time | Screen | On-screen action | Narration (English) |
| --- | --- | --- | --- |
| 0:00–0:12 | Booth setup | Laptop on the game URL, second monitor on `/?mode=board`, sound on | “A booth line moves fast. Whatever is on this screen has thirty seconds to be understood.” |
| 0:12–0:25 | Attract | Ghost cursor plays the demo; point at “WATCH · REMEMBER · CLICK” and the local top 10 | “No tutorial. The screen teaches the rule while people wait.” |
| 0:25–0:30 | Attract → first click | Click anywhere — round 1 starts, the click is not consumed | “One click starts it. One click plays it.” |
| 0:30–1:15 | Full round 1 session (real time) | Play all six rounds; let round 3 show the live `COMBO ×1.2 ACTIVE`; show `?mode=board` updating beside it | “Six flashes. Click where they were. Distance is the score — and accuracy is continuous, not pass or fail.” |
| 1:15–1:30 | Summary | Score, grade, `LOCAL BEST 8,120` (with the demo board seeded), chips, `BASE × 1.2 COMBO = TOTAL` | “Every round is broken out, so the next player knows exactly what to beat.” |
| 1:30–1:50 | Initials → Leaderboard | Enter initials with the keypad, show `NEW` row; press `PLAY AGAIN` to restart immediately | “Three seconds on the score screen, three letters, and the next player. The leaderboard lives on this machine — no Wi-Fi.” |
| 1:50–2:15 | Design rationale | Cut to `js/config.js` difficulty table and the 40/80/140 px rings (shot3) | “Round one is winnable, round six is a clutch; 40 px is the same distance on a laptop and a 55-inch display.” |
| 2:15–2:40 | JetBrains usage | Show the real IDE / Junie / Air session from §7 | “…built in <Rider or WebStorm> with Junie…, reviewed in Air…” *(only what actually happened)* |
| 2:40–2:52 | URL + QR | Attract screen with URL / QR | “Play it here.” |

Recording checklist: public on YouTube · under 3 minutes · no personal data on screen (fresh
`localStorage` shows “NO SCORES YET”, or use demo initials KIM/LEE/PRK) · sound on (or captions).

---

## 9. Best AI-Powered Workflow Story ($1,000) — how to enter

- **Bonus entry:** a direct URL to the case study — after publishing,
  `https://github.com/<owner>/snap-call/blob/main/AI_SHOWCASE.md` (or a blog post / short video).
- **The write-up is `AI_SHOWCASE.md`** in the repository root. It is complete and truthful about
  what AI did in this build, with named tests and commits; it explicitly marks the JetBrains tool
  evidence that must be added after §7.
- **Eligible tools for this bonus** are JetBrains IDEs, Junie, or JetBrains Air. The same obligation as
  §7 applies: add the real session evidence before submitting the bonus link.

---

## 10. Submission checklist

**Product & verification (done in this repository)**

- [x] Complete loop start → play → score → initials → leaderboard → reset
- [x] 30 s session, 6 rounds, single-click / touch input, no tutorial
- [x] Local top-10 leaderboard, offline, survives reload
- [x] Second display `?mode=board` with live updates
- [x] Clean idle reset and immediate `PLAY AGAIN`
- [x] Deterministic `?seed=` rehearsal mode
- [x] Accessibility pass: shape + colour coding, aria-live, reduced motion, focus states
- [x] 60/60 unit tests, 93/93 E2E checks, static audit PASS, 0 console errors, 0 external requests
- [x] `LICENSE` (MIT) at repository root
- [x] Secrets / personal data scan: 0 hits
- [x] `README.md`, `AI_SHOWCASE.md`, `docs/SUBMISSION.md`, screenshots
- [x] Local git history with clean working tree

**Owner actions remaining (not done — cannot be done by the assistant)**

- [ ] **Devpost registration (do this first)** — join the hackathon on Devpost; the All Products Pack
      and AI Ultimate codes arrive by email within 5 business days, while supplies last.
- [ ] **JetBrains tool session** — Rider (recommended for Category 3) or WebStorm (or another JetBrains
      IDE), Junie and JetBrains Air actually used on this project; commit `.idea/`, `.junie/`, `.air/`;
      take 2–3 screenshots; rewrite §7 with only what happened.
- [ ] **GitHub public repository** — push this folder, confirm the repository root shows `LICENSE`
      and the About section links it.
- [ ] **Working access link** — enable GitHub Pages (or any static host) and play once while
      logged out; test `/?mode=board` on a second screen.
- [ ] **Demo video** — record with §8 script (< 3 min), upload public YouTube, check playback logged out.
- [ ] **Devpost form** — register/enter the hackathon, select Category 3, paste §1 text, §6
      methodology, final §7 tooling explanation, demo video URL, working link, repository link.
- [ ] **Bonus entry** — paste the public `AI_SHOWCASE.md` URL (after its JetBrains evidence section is updated).
- [ ] **Submit by 2027-01-13 04:00 KST** (2027-01-12 11:00 PT) and keep a confirmation screenshot.

---

## 11. Security & privacy statement

- No secrets, API keys, tokens, email addresses, phone numbers, resident numbers or personal file
  paths exist in the repository — `tests/static_checks.py` scans every text file for 12 patterns
  (API keys, GitHub/AWS/Google/Slack tokens, private keys, bearer tokens, email, KR phone, RRN,
  home paths, password assignments) and must report 0 hits.
- No third-party scripts, analytics, fonts, images, audio or network calls: the runtime contains
  zero external URLs (only the standard SVG XML namespace in the favicon data URI).
- Leaderboard data is stored locally in `localStorage` under `snapcall.*` keys and never leaves the
  machine. Initials are sanitised to `[A-Z0-9]{3}` on write and on every read.
- The map, shapes and wording are original; “Cloud9 × JetBrains” appears only as a text label
  describing the booth context.

---

## 12. Quick local demo (no keys, no accounts)

```bash
cd work/cloud9-snap-call
python3 -m http.server 8080
# game:    http://localhost:8080/?seed=20270113   (same six rounds every time)
# board:   http://localhost:8080/?mode=board      (second monitor)
# verify:  python3 tests/run_all.py
```
