# SNAP CALL — Demo Video Script (under 3 minutes, public YouTube)

**Hackathon:** Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 — Category 3: Event Mini Game
**Target length:** **2:52** — the Official Rules say the video *"should be less than three (3) minutes. Judges are not required to watch beyond three minutes."* Leave the last seconds as headroom.
**Language:** English narration (all submission materials must be English). Captions on.
**Visibility:** **Public** on YouTube (the rules call for a public video). Check playback while logged out.
**Music:** none, or only audio you own — no third-party or copyrighted music. No third-party logos or artwork on screen.
**Personal data:** none on screen. Use `localStorage` with demo initials (KIM / LEE / PRK) or a fresh board that reads "NO SCORES YET".

---

## 1. Before you record (5 minutes)

| # | Do this | Why |
| --- | --- | --- |
| 1 | `cd work/cloud9-snap-call && python3 -m http.server 8080` | ES modules need `http://`, not `file://` |
| 2 | Open **`http://localhost:8080/?seed=20270113`** in Chrome, full screen (F11) | deterministic rehearsal: the same six rounds on every take |
| 3 | Put a **second window / monitor** on **`http://localhost:8080/?mode=board`** | the second-display leaderboard used in the story |
| 4 | Sound **on** (the game synthesises its own audio; no audio files) | the final-3-second tick is part of the booth feel |
| 5 | Play one full session first, then **clear only the score** if you want a blank board — or keep 2–3 real entries (initials KIM, LEE, PRK) so the top 10 looks used | an empty board shows "NO SCORES YET" / "WAITING FOR THE FIRST ENTRY" |
| 6 | Recording settings: 1600 × 900 (or 1920 × 1080) screen or window capture, browser zoom 100 %, 30 fps, mic test 10 s | readable 40 px rings and text |
| 7 | Have `js/config.js` open in a tab (difficulty table) and `docs/shot3_result.png` or the game on the score screen for the "40 / 80 / 140 px" moment | supports the design-rationale section |
| 8 | **JetBrains session evidence on hand** — the recorded Junie CLI session in `.junie/` (`change.diff`, `transcript.md`, `.junie/README.md`) — 20–30 s clip or 2 screenshots | required by the hackathon; see `docs/SUBMISSION_FINAL.md` Field 6 |

> The JetBrains session **has happened** (2026-12-28, headless Junie CLI 26.9.7 — `.junie/`). The
> 2:05–2:32 segment shows that real session's evidence; do not record it with a different tool or
> claim an IDE that did not run.

---

## 2. Timed script (total 2:52)

| Time | Screen / action | Narration (English — read or paraphrase) |
| --- | --- | --- |
| **0:00–0:10** | Cold open: laptop on the game, second monitor on `?mode=board`, booth mood | "A booth line moves fast. Whatever is on this screen has thirty seconds to be understood." |
| **0:10–0:22** | **Attract** screen: ghost cursor plays the demo; point at "WATCH · REMEMBER · CLICK" and the local top 10 | "No tutorial. The attract screen teaches the rule while people wait — and shows the top ten they could beat." |
| **0:22–0:30** | Click anywhere once — round 1 `READY` → `WATCH` | "One click starts it. One click plays it." |
| **0:30–1:05** | **Full six-round session, real time, uncut**: let the flash happen, click after the enemies vanish; let round 3 show the live `STREAK` → `COMBO ×1.2 ACTIVE` chip | "Six flashes. One to four enemies, half a second on the map, then click where they were. Distance is the score — continuous, not pass or fail." *(no talking over the final three seconds; let the tick play)* |
| **1:05–1:20** | **Summary**: total, grade, `LOCAL BEST` / `NEW LOCAL BEST`, per-round chips, `BASE × 1.2 COMBO = TOTAL` | "Every round is broken out, the combo math is shown, and the next player knows exactly what to beat." |
| **1:20–1:40** | **Initials** with the on-screen keypad (or keyboard) → **Leaderboard** `NEW` row flashes → point at the second display updating → press **PLAY AGAIN** | "Three letters, and the next player. The leaderboard lives on this machine — no Wi-Fi — and the second display updates live." |
| **1:40–2:05** | Cut to `js/config.js` difficulty table and the 40 / 80 / 140 px rings (a score screen or `docs/shot3_result.png`); quick cut back to the game on a narrow window to show the same rings scaling | "Round one is winnable, round six is a clutch. Forty pixels or less is PERFECT — and forty pixels means the same on a 13-inch laptop and a 55-inch booth display, because the game draws in one virtual 1600 by 900 space." |
| **2:05–2:32** | **JetBrains usage — the real session's evidence**: show `.junie/change.diff` and `.junie/README.md` (or the transcript) on screen — the 14-line `js/main.js` keyboard change and its verification line | "The JetBrains AI Coding Agent Junie — the Junie CLI — ran on this repository under the hackathon's JetBrains AI Ultimate licence. I asked it to find one accessibility gap in the play rounds; it found that Space and Enter could not make a call, and wrote this fourteen-line fix. I reviewed the diff, kept it, and the suites plus a keyboard probe hold it — the prompt, transcript and diff are committed in the .junie folder." |
| **2:32–2:44** | Quick cut: idle 15-second reset back to attract; DevTools Network panel showing **0 external requests** (optional 3 s) | "Every screen resets itself after fifteen seconds, and the whole game is static files: zero dependencies, zero build, zero network." |
| **2:44–2:52** | End card: attract screen with the game URL and a QR code | "Play it here — SNAP CALL." |

**Ends at 2:52 — 8 seconds under the limit.**

---

## 3. Shot list / b-roll (optional pickups)

| Shot | Where | Use for |
| --- | --- | --- |
| Booth setup wide shot | laptop + second monitor | 0:00 |
| Attract with ghost cursor | `/?seed=20270113` | 0:10 |
| Round 3 combo chip `STREAK 3/3 → COMBO ×1.2 ACTIVE` | during the session | 0:30–1:05 |
| Summary chips `BASE × 1.2 COMBO = TOTAL` | after round 6 | 1:05 |
| Initials keypad with three letters | after summary | 1:20 |
| Board `NEW` row + second display flash | within 2 s of saving | 1:30 |
| `?mode=board` empty state "WAITING FOR THE FIRST ENTRY" | optional cutaway | 1:20 |
| 40/80/140 px rings | `docs/shot3_result.png` or live | 1:40 |
| Mobile landscape 16:9 stage | phone browser | optional |
| DevTools Network: 0 external requests | Chrome DevTools | 2:32 |

Existing stills you can cut to (captured by the test suite): `docs/shot1_attract.png` ·
`docs/shot2_play.png` · `docs/shot3_result.png` · `docs/shot4_board.png` · `docs/shot5_initials.png` ·
`docs/shot6_board_mode.png` · `docs/shot7_mobile_landscape.png` · `docs/shot7_mobile_portrait.png` ·
`docs/architecture.png`.

---

## 4. Editing and upload

1. Trim to **≤ 2:59** (target 2:52). Keep the scoring moment uncut — do not speed up or skip the flash.
2. Add captions (auto-captions are fine; fix "SNAP CALL", "PERFECT", "GREAT", "GOOD").
3. No music, or only audio you own. No third-party trademarks, logos, or Riot artwork in frame.
4. Upload to **YouTube** as **Public** (not Unlisted), title and description below; check the video plays while logged out.
5. Copy the URL into `docs/SUBMISSION_FINAL.md` Field 5 and the Devpost form.

**Suggested YouTube title**

```
SNAP CALL — a 30-second booth mini-game (Cloud9 × JetBrains hackathon, Category 3)
```

**Suggested YouTube description**

```
SNAP CALL is a 30-second booth mini-game for a Cloud9 event booth: enemies flash on a tactical map for half a second, vanish, and you click where they were. Score = distance to the group's centre of mass + reaction speed. Six rounds, a local top-10 leaderboard that needs no Wi-Fi, and a second-display board mode.

Built for Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 — Category 3: Event Mini Game.

- Play: <LIVE_URL>
- Second display: <LIVE_URL>?mode=board
- Same six rounds every time: <LIVE_URL>?seed=20270113
- Code: <GITHUB_REPO_URL>
- Category: Category 3 — Event Mini Game
```

**Suggested tags:** `cloud9`, `jetbrains`, `hackathon`, `minigame`, `booth game`, `html5 canvas`, `javascript`

---

## 5. What not to do

- Do not show keys, email addresses, phone numbers, other browser tabs, or the desktop.
- Do not claim a JetBrains tool in narration that was not used in the recorded session.
- Do not exceed 3:00 — judges are not required to watch beyond three minutes.
- Do not describe or draw Riot titles, agents or logos; the map is an original A/B/C + MID grid.
