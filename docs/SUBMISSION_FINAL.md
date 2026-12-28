# SNAP CALL — Final Devpost Submission Copy

**Use this file for the Devpost form.** Every fenced block is final English text. Only the tokens
in angle brackets (`⟨…⟩`) are replaced at paste time: the YouTube URL (after the video is recorded)
and the JetBrains tools paragraph that is written **only** after the JetBrains session has actually
happened. The live URL and the repository URL were filled in on 2026-12-28 after the public push
and GitHub Pages deployment.

| Item | Value |
| --- | --- |
| Hackathon | Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 (Devpost) |
| Category | **Category 3 — Event Mini Game** |
| Project name | **SNAP CALL** |
| Version | 1.1.0 (built December 2026 — new project) |
| Deadline | **2027-01-12 11:00 PT = 2027-01-13 04:00 KST** |
| Judging | 2027-01-27 ~ 2027-02-03 (PT) · winners on or around 2027-02-08 (PT) |
| Participant check | 2026-12-25 00:20 KST — Devpost page shows 5,620 participants, $25,000 pool, deadline unchanged |
| Registration | done (2026-12-24, Devpost) · JetBrains account created · **JetBrains licence codes: received 2026-12-25 13:45 KST (Gmail thread `1a2ab85123215a01`) — All Products Pack + AI Ultimate, 2 months each, including Junie; not redeemed yet** (see "JetBrains licence codes" below; code values are never written to any document) |
| Local repo | `work/cloud9-snap-call/` · public **https://github.com/antjs2109-make/snap-call** (MIT, pushed 2026-12-28, `main` @ `2cf9531`; secret/PII scan 0 including git history) |
| Live site | **https://antjs2109-make.github.io/snap-call/** — GitHub Pages, `main` / root, built 2026-12-28; `/`, `/?mode=board`, `/?seed=20270113` all HTTP 200, 0 console errors, 0 external requests |
| Status | **ready to paste** except the YouTube URL token and the JetBrains tooling paragraph (the single remaining project-side blocker) |

Required by Devpost ("What to Submit"): working project link · code repository · demo video (≤ 3 min,
public YouTube) · methodology write-up · tooling explanation · one category · (optional) bonus link.

---

## Field 1 — Project name

```
SNAP CALL
```

---

## Field 2 — Elevator pitch (one line)

```
A 30-second booth mini-game for Cloud9 events: enemies flash on a tactical map, vanish, and you click where they were.
```

---

## Field 3 — Text description (paste into "About the project" / description field)

```
SNAP CALL is a fast booth mini-game built for a Cloud9 event. Each round shows one to four enemy silhouettes on an abstract tactical map for 0.5–0.8 seconds. When they disappear, the player clicks once where the group was. The score is the distance between the click and the group's true centre of mass, plus a reaction-speed bonus. Six rounds, thirty seconds, then a score screen, three-letter initials, and a local leaderboard.

WHAT IS IN IT
- One input, no tutorial: a click or touch starts the game and places one guess per round; the attract screen plays a self-running demo that teaches the rule silently.
- Continuous distance scoring (≤40 px PERFECT 1,000 · ≤80 GREAT 700 · ≤140 GOOD 400 · else OFF TARGET 100), a reaction-speed bonus up to +200, and a ×1.2 combo when three GREAT-or-better rounds come in a row — maximum session 8,486.
- The score is always explained: a live combo HUD (STREAK n/3 → COMBO ×1.2 ACTIVE), per-round chips, and BASE × 1.2 COMBO = TOTAL on the summary.
- Booth-ready: every screen returns to attract after 15 seconds without input, the summary advances itself, PLAY AGAIN starts a new session immediately, and an early click shows a non-consuming "TOO EARLY — WAIT UNTIL THEY VANISH" nudge.
- Local top-10 leaderboard stored in the browser (localStorage) that survives reload — no Wi-Fi needed — plus a second display at ?mode=board that shows the top ten full screen, updates live and flashes a new entry.
- Accessible: colour + shape coded enemies, high-contrast palette, focus-visible controls, aria-live phase announcements, reduced-motion support, on-screen keypad or physical keyboard for initials.
- A deterministic ?seed= mode replays the exact same six rounds for rehearsals and video capture.
- Zero dependencies, zero build, zero network: one static page; fonts bundled under OFL; every sound synthesised with Web Audio.

JETBRAINS TOOLS USED
⟨TOOLING_PARAGRAPH — paste the final Tooling explanation from Field 6 here⟩
```

---

## Field 4 — Built with (Devpost "Built with" tags)

```
html5-canvas, javascript, es-modules, web-audio-api, localstorage, css-container-queries, playwright, node-test, ⟨JetBrains tools actually used — e.g. JetBrains Rider, JetBrains WebStorm, Junie, JetBrains Air⟩
```

---

## Field 5 — Links ("Try it out" on Devpost)

| Devpost field | Value |
| --- | --- |
| Demo video (public YouTube, up to 3 minutes) | `⟨YOUTUBE_VIDEO_URL⟩` — script: `docs/DEMO_VIDEO_SCRIPT.md` (ends 2:52) |
| Live / working project URL | **https://antjs2109-make.github.io/snap-call/** — GitHub Pages (`main` / root), HTTP 200 verified 2026-12-28 |
| Code repository URL | **https://github.com/antjs2109-make/snap-call** — public, MIT licence visible in About |
| Second display (optional, mention in text) | **https://antjs2109-make.github.io/snap-call/?mode=board** |
| Reproducible demo link | **https://antjs2109-make.github.io/snap-call/?seed=20270113** |
| Bonus — Best AI-Powered Workflow Story | **https://github.com/antjs2109-make/snap-call/blob/main/AI_SHOWCASE.md** — public now; §5 still needs the JetBrains session facts (§9) |

Live check 2026-12-28 (logged-out headless Chromium against the GitHub Pages URL): `/`, `/?mode=board`, `/?seed=20270113` all HTTP 200 — 0 console errors, 0 failed requests, 0 non-same-origin requests; one click on `/` starts round 1/6 (`NOW — CLICK`).

---

## Field 6 — Tooling explanation (REQUIRED, Stage-1 pass/fail)

> **Fill only with what actually happened.** Do not paste this field while any sentence below still
> has a `⟨…⟩` token or describes a tool that was not used. The hackathon requires at least one
> JetBrains tool (a JetBrains IDE such as Rider or WebStorm, JetBrains Air, or AI Coding Agent Junie)
> to be genuinely used; Stage 1 checks this and the Technological Implementation criterion asks how
> thoroughly the tool was used. For Category 3, **Rider is highly recommended**; WebStorm is the
> natural fit for this JavaScript project.

**Final paragraph (rewrite each `⟨…⟩` with the real session, then delete unused sentences):**

```
I built and verified SNAP CALL in ⟨Rider / WebStorm / other JetBrains IDE⟩. I opened the project in the IDE, used its run configurations to run the Node unit suite (node --test tests/unit.test.mjs) and the Playwright end-to-end suite (tests/playloop_test.py), and used it to ⟨edit / debug the exact thing⟩. ⟨Junie⟩ made ⟨one exact, reviewable change⟩; I reviewed the diff in ⟨JetBrains Air / Junie's diff view⟩ and ⟨kept / adjusted⟩ it before committing, with the result locked by ⟨the test that covers it⟩. The .idea/ folder (and .junie/ or .air/ if used) is committed as evidence, and the repository's README names the tool(s) that were actually used.
```

**Evidence the session must leave in the repository**

1. `.idea/` committed (run configurations for `node --test tests/unit.test.mjs` and `tests/playloop_test.py`, project SDK, line length settings).
2. `.junie/` (prompt + diff of one real, reviewable change) and/or `.air/` if JetBrains Air was used.
3. 2–3 screenshots of the IDE / Junie / Air session in `docs/` (e.g. `docs/jetbrains-ide.png`).
4. `AI_SHOWCASE.md` §5 updated with the same session facts (the bonus link depends on it).
5. README "Built with" / tech line updated to name the tool(s) actually used.

---

## Field 7 — Methodology write-up (REQUIRED)

```
The category asks for four things: a session under three minutes, no tutorial, clean resets between players, and a local leaderboard that works without Wi-Fi. We designed backwards from those.

Thirty seconds of play leaves room for a line to move. One input — a click — removes the need for instructions; the attract mode teaches the rule before a player touches the screen. Continuous distance scoring, rather than pass or fail, spreads players across a real score range, which is what makes a leaderboard worth beating and makes people play again. Round one is a guaranteed success (one enemy, 0.8 s); round six is a genuine clutch (four enemies, 0.5 s), so a first-time player succeeds once before it gets hard.

Booth reliability is a feature, not plumbing. Every screen returns to attract after 15 seconds without input; the score screen advances itself; the initials pad works with a finger or a keyboard; a second screen at ?mode=board shows the top ten live and flashes a new top score. Every asset is local and the game is a static page, because booth Wi-Fi should not be a dependency. The whole state machine reads the clock instead of scheduling timers, so a dropped frame cannot leave the kiosk stuck between phases. Scoring and round generation are pure functions with no DOM, timer or storage access, so they are tested directly in Node (60 tests) and again through the real game in a browser (93 end-to-end checks).

We rejected two designs: a two-input version (click a site, then enter a count) because it needs a tutorial, and a native desktop wrapper because a URL is the lowest-friction way for a judge or a booth volunteer to open the game.
```

---

## Field 8 — Category

```
Category 3 — Event Mini Game
```

---

## Field 9 — Bonus: Best AI-Powered Workflow Story (optional, $1,000)

- **Bonus link:** `⟨BONUS_SHOWCASE_URL⟩` → the public URL of `AI_SHOWCASE.md` in the repository
  (e.g. `https://github.com/<owner>/snap-call/blob/main/AI_SHOWCASE.md`).
- **Eligible tools:** JetBrains IDEs, Junie, JetBrains Air — the same session as Field 6 must be
  reflected in `AI_SHOWCASE.md` §5 before the link is pasted.
- **One-paragraph pitch (optional, if the form asks for a blurb):**

```
SNAP CALL was built in an AI-powered loop: AI wrote the code and the test harness, and every claim had to be provable by running it. A zero-dependency ES-module game, a 60-test Node unit suite, a 93-check Playwright booth loop and a static audit were written and re-run together; eight real bugs were reproduced, fixed and locked by named tests (typing M in initials muted the game, the 15 s idle watchdog drained during a no-click run, the ×1.2 combo was invisible until the score screen). The story names exactly what AI decided and what the builder kept: the rule, the numbers a player feels, and what gets claimed as done.
```

---

## Field 10 — "Try it out" / judge quick path (short text, optional)

```
Open the live link and click once. Click once anywhere to start: six flashes, one click per round, then score → initials → leaderboard. Open ?mode=board on a second monitor for the booth leaderboard. Add ?seed=20270113 to replay the same six rounds every time. No install, no login, no network. To verify locally: python3 -m http.server 8080, then python3 tests/run_all.py (static 19/19 · unit 60/60 · E2E 93/93).
```

---

## JetBrains licence codes — verified 2026-12-28 21:45 KST (read-only Gmail check)

- **Thread:** `1a2ab85123215a01` — From `Devpost Credits <janet@devpost.com>`, Fri 2026-12-25 04:45:54 UTC = **13:45 KST**, subject "Cloud9 x JetBrains Hackathon - Welcome & AI Credits", unread / inbox.
- **Contents:** two codes — one **All Products Pack** code, one **AI Ultimate** code. The code values are deliberately **not** written to this file, the repository, the report or any log; they stay in the email only.
- **Term:** the email says each code gives **2 months of access** to All Products Pack and JetBrains Air via AI Ultimate, including the AI Coding Agent **Junie**. The email states **no fixed expiry date** for redeeming the codes.
- **Activation condition (from the email):** AI Ultimate needs an existing JetBrains IDE licence, an All Products Pack licence, or trial / EAP access; student licences are not valid. Redeem the All Products Pack code first.
- **Redemption URL in the email:** [official guidance](https://sales.jetbrains.com/hc/en-gb/articles/206544449-Redeem-a-coupon-promo-code-or-discount-code) → JetBrains redeem page **https://www.jetbrains.com/store/redeem/** (code + name + email + country + product; no account password needed).
- **Not redeemed yet** as of 2026-12-28 21:50 KST.

## Pre-submission gate — verified 2026-12-25 00:21–00:33 KST; public push and Pages re-verified 2026-12-28 21:40–21:55 KST

| Gate | Result |
| --- | --- |
| `python3 tests/run_all.py` (with Node v22.14.0) | **ALL SUITES PASSED** — static 19/19 · unit 60/60 · E2E 93/93 |
| Console / page errors | 0 / 0 |
| External network requests | 0 (126 same-origin requests) |
| Shipped runtime | 247.5 KB (< 300 KB budget) |
| Secrets / PII scan (static check, 12 patterns × text files) | 0 hits |
| Git history PII/secret scan (all commits) | 0 findings |
| Screenshots | 8 in `docs/` — shot1_attract, shot2_play, shot3_result, shot4_board, shot5_initials, shot6_board_mode, shot7_mobile_portrait, shot7_mobile_landscape |
| Architecture summary image | `docs/architecture.svg` + `docs/architecture.png` |
| Demo video script | `docs/DEMO_VIDEO_SCRIPT.md` (2:52, under 3 minutes) |
| Local build | none required — static files; `python3 -m http.server 8080` serves `index.html` |
| Re-run 2026-12-28 21:40 KST | `python3 tests/run_all.py` → **ALL SUITES PASSED** — static 19/19 · unit 60/60 · E2E 93/93, 0 console / page errors, 0 external requests |
| Company-name / internal-figure audit 2026-12-28 | 0 hits for the owner's employer or its brands, 0 personal identifiers, 0 key / licence-code patterns across tracked files, all commits, PNG text data and fonts; the only non-English strings are two Korean UI hints in `index.html` |
| Public repo 2026-12-28 | https://github.com/antjs2109-make/snap-call — public, default `main`, MIT, 40 tracked files, 6 commits (`2cf9531` HEAD) |
| GitHub Pages 2026-12-28 | source `main` / root, status `built`, HTTPS enforced → https://antjs2109-make.github.io/snap-call/ |
| Live-page check 2026-12-28 | `/`, `/?mode=board`, `/?seed=20270113` HTTP 200; headless Chromium: 0 console errors, 0 failed requests, 0 non-same-origin requests; click starts round 1/6 |

---

## Submit-day order (owner)

1. **JetBrains codes (received 2026-12-25 13:45 KST) → redeem → do the JetBrains session** → commit
   `.idea/` (and `.junie/` / `.air/`) → write Field 6 and `AI_SHOWCASE.md` §5. **This is the single
   remaining project-side blocker (Stage 1 pass/fail).**
   - Environment check 2026-12-28: the GUI JetBrains IDE cannot run in the agent sandbox (no display,
     no Xvfb, no Java). The **Junie CLI does run headless** here: `@jetbrains/junie` 26.9.7 (npm,
     Node ≥ 20) starts non-interactively (`junie --task … --output-format json`) and accepts an auth
     token from https://junie.jetbrains.com/cli (JetBrains account sign-in) or a BYOK key. A headless
     Junie session is therefore possible after the code is redeemed and the owner signs in; the GUI
     IDE with `.idea/`, `.junie/` and IDE screenshots needs the owner's desktop.
2. ~~Push to a public GitHub repository~~ **done 2026-12-28** → https://github.com/antjs2109-make/snap-call
   (root `LICENSE` visible in About; pushed with `git push` because `gh repo create` / Pages API are
   blocked for the GitHub App token — repo creation and Pages were enabled from the signed-in browser).
3. ~~Enable GitHub Pages~~ **done 2026-12-28** → https://antjs2109-make.github.io/snap-call/ (`main` / root).
4. **Owner:** record the demo video with `docs/DEMO_VIDEO_SCRIPT.md` (2:52, English voice-over), upload
   to YouTube as **Public**, check playback logged out, confirm duration < 3:00 → fills `⟨YOUTUBE_VIDEO_URL⟩`.
5. **Owner:** Devpost → Submit project → Category 3 → paste Fields 1–10 → Submit by **2027-01-13 04:00 KST**.
6. Save the confirmation screenshot.
