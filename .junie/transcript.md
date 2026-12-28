# Session transcript

### Read index.html

### Read js/ui/views.js

### Read tests/unit.test.mjs [1-111]

### Read tests/static_checks.py [1-111]

### Read js/main.js [1-111]

### Ran node --test tests/unit.test.mjs && python3 tests/static_checks.py

```text
TAP version 13
# Subtest: tierFor: 0 px is PERFECT 1000
ok 1 - tierFor: 0 px is PERFECT 1000
  ---
  duration_ms: 2.458692
  ...
# Subtest: tierFor: 40 px is still PERFECT (inclusive boundary)
ok 2 - tierFor: 40 px is still PERFECT (inclusive boundary)
  ---
  duration_ms: 0.09005
  ...
# Subtest: tierFor: 40.01 px is GREAT 700 (off-by-one guard)
ok 3 - tierFor: 40.01 px is GREAT 700 (off-by-one guard)
  ---
  duration_ms: 0.07467
  ...
# Subtest: tierFor: 80 px is GREAT (inclusive boundary)
ok 4 - tierFor: 80 px is GREAT (inclusive boundary)
  ---
  duration_ms: 0.05986
  ...
# Subtest: tierFor: 80.01 px is GOOD 400
ok 5 - tierFor: 80.01 px is GOOD 400
  ---
  duration_ms: 0.0551
  ...
# Subtest: tierFor: 140 px is GOOD (inclusive boundary)
ok 6 - tierFor: 140 px is GOOD (inclusive boundary)
  ---
  duration_ms: 0.10383
  ...
# Subtest: tierFor: 140.01 px is OFF TARGET 100
ok 7 - tierFor: 140.01 px is OFF TARGET 100
  ---
  duration_ms: 0.1113
  ...
# Subtest: tierFor: Infinity is a timeout (MISSED, 0)
ok 8 - tierFor: Infinity is a timeout (MISSED, 0)
  ---
  duration_ms: 0.07476
  ...
# Subtest: tierFor: NaN is a timeout (MISSED, 0)
ok 9 - tierFor: NaN is a timeout (MISSED, 0)
  ---
  duration_ms: 0.169681
  ...
# Subtest: tierFor: a huge miss is still OFF TARGET 100
ok 10 - tierFor: a huge miss is still OFF TARGET 100
  ---
  duration_ms: 0.23894
  ...
# Subtest: timeBonus: instant click caps at TIME_BONUS_MAX
ok 11 - timeBonus: instant click caps at TIME_BONUS_MAX
  ---
  duration_ms: 0.14033
  ...
# Subtest: timeBonus: linear inside the window
ok 12 - timeBonus: linear inside the window
  ---
  duration_ms: 0.03816
  ...
# Subtest: timeBonus: click at the last millisecond scores 0
ok 13 - timeBonus: click at the last millisecond scores 0
  ---
  duration_ms: 0.03722
  ...
# Subtest: timeBonus: reaction longer than the window clamps to 0
ok 14 - timeBonus: reaction longer than the window clamps to 0
  ---
  duration_ms: 0.0652
  ...
# Subtest: timeBonus: non-finite input scores 0
ok 15 - timeBonus: non-finite input scores 0
  ---
  duration_ms: 0.02514
  ...
# Subtest: scoreRound: timeout keeps 0 points and no bonus
ok 16 - scoreRound: timeout keeps 0 points and no bonus
  ---
  duration_ms: 0.07088
  ...
# Subtest: scoreRound: PERFECT + speed bonus
ok 17 - scoreRound: PERFECT + speed bonus
  ---
  duration_ms: 0.03765
  ...
# Subtest: scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40
ok 18 - scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40
  ---
  duration_ms: 0.0981
  ...
# Subtest: distance: Euclidean distance (3-4-5)
ok 19 - distance: Euclidean distance (3-4-5)
  ---
  duration_ms: 0.05423
  ...
# Subtest: distance: missing point is Infinity (never a free PERFECT)
ok 20 - distance: missing point is Infinity (never a free PERFECT)
  ---
  duration_ms: 0.0375
  ...
# Subtest: streakState: trailing nulls (unplayed rounds) keep the live streak
ok 21 - streakState: trailing nulls (unplayed rounds) keep the live streak
  ---
  duration_ms: 0.1253
  ...
# Subtest: streakState: three in a row flips combo on
ok 22 - streakState: three in a row flips combo on
  ---
  duration_ms: 0.056581
  ...
# Subtest: streakState: a second-best round breaks the current streak but not the best
ok 23 - streakState: a second-best round breaks the current streak but not the best
  ---
  duration_ms: 0.05182
  ...
# Subtest: streakState: GOOD with max bonus (600) does not count toward combo
ok 24 - streakState: GOOD with max bonus (600) does not count toward combo
  ---
  duration_ms: 0.04985
  ...
# Subtest: streakState: timed-out round breaks the streak
ok 25 - streakState: timed-out round breaks the streak
  ---
  duration_ms: 0.12265
  ...
# Subtest: streakState: empty / non-array is safe
ok 26 - streakState: empty / non-array is safe
  ---
  duration_ms: 0.12573
  ...
# Subtest: finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling
ok 27 - finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling
  ---
  duration_ms: 0.23446
  ...
# Subtest: finalizeSession: two in a row is not a combo
ok 28 - finalizeSession: two in a row is not a combo
  ---
  duration_ms: 0.07702
  ...
# Subtest: finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2
ok 29 - finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2
  ---
  duration_ms: 0.042021
  ...
# Subtest: finalizeSession: unplayed rounds (clock expired) count as zero
ok 30 - finalizeSession: unplayed rounds (clock expired) count as zero
  ---
  duration_ms: 0.08459
  ...
# Subtest: finalizeSession: empty results is a zero score, no crash
ok 31 - finalizeSession: empty results is a zero score, no crash
  ---
  duration_ms: 0.04493
  ...
# Subtest: finalizeSession: non-array/non-object input is safe
ok 32 - finalizeSession: non-array/non-object input is safe
  ---
  duration_ms: 0.08187
  ...
# Subtest: gradeFor: every grade threshold
ok 33 - gradeFor: every grade threshold
  ---
  duration_ms: 0.03753
  ...
# Subtest: config: a worst-case full session fits inside the 30-second match clock
ok 34 - config: a worst-case full session fits inside the 30-second match clock
  ---
  duration_ms: 0.0665
  ...
# Subtest: config: six rounds with the documented enemy curve
ok 35 - config: six rounds with the documented enemy curve
  ---
  duration_ms: 0.14311
  ...
# Subtest: config: session is 30 s, idle reset 15 s, top 10
ok 36 - config: session is 30 s, idle reset 15 s, top 10
  ---
  duration_ms: 0.03983
  ...
# Subtest: config: tiers and grades are ordered as documented
ok 37 - config: tiers and grades are ordered as documented
  ---
  duration_ms: 1.346131
  ...
# Subtest: buildSession: same seed → identical six rounds (replayable demo)
ok 38 - buildSession: same seed → identical six rounds (replayable demo)
  ---
  duration_ms: 0.62788
  ...
# Subtest: buildSession: different seeds produce different layouts
ok 39 - buildSession: different seeds produce different layouts
  ---
  duration_ms: 0.1748
  ...
# Subtest: buildSession: enemy counts and timings follow CONFIG.ROUNDS
ok 40 - buildSession: enemy counts and timings follow CONFIG.ROUNDS
  ---
  duration_ms: 0.058681
  ...
# Subtest: buildSession: every target stays inside its zone and the playfield
ok 41 - buildSession: every target stays inside its zone and the playfield
  ---
  duration_ms: 1.30483
  ...
# Subtest: buildSession: centroid is the exact centre of mass of the targets
ok 42 - buildSession: centroid is the exact centre of mass of the targets
  ---
  duration_ms: 0.128701
  ...
# Subtest: buildSession: seed 0 is accepted and deterministic
ok 43 - buildSession: seed 0 is accepted and deterministic
  ---
  duration_ms: 0.12436
  ...
# Subtest: buildDemoRound: two enemies, 600 ms flash, 2000 ms window
ok 44 - buildDemoRound: two enemies, 600 ms flash, 2000 ms window
  ---
  duration_ms: 0.0921
  ...
# Subtest: mulberry32: deterministic in [0, 1)
ok 45 - mulberry32: deterministic in [0, 1)
  ---
  duration_ms: 0.211371
  ...
# Subtest: randomSeed: returns an unsigned 32-bit integer
ok 46 - randomSeed: returns an unsigned 32-bit integer
  ---
  duration_ms: 0.08079
  ...
# Subtest: pick / range helpers stay in bounds
ok 47 - pick / range helpers stay in bounds
  ---
  duration_ms: 0.1142
  ...
# Subtest: map: zones and lanes are internally consistent
ok 48 - map: zones and lanes are internally consistent
  ---
  duration_ms: 0.11934
  ...
# Subtest: leaderboard: empty board loads [] and bestScore null
ok 49 - leaderboard: empty board loads [] and bestScore null
  ---
  duration_ms: 0.13402
  ...
# Subtest: leaderboard: first submission is placed, recorded and persisted
ok 50 - leaderboard: first submission is placed, recorded and persisted
  ---
  duration_ms: 11.742168
  ...
# Subtest: leaderboard: second lower score is ranked but not a record
ok 51 - leaderboard: second lower score is ranked but not a record
  ---
  duration_ms: 0.229301
  ...
# Subtest: leaderboard: a new top score takes rank 0 and sets the record flag
ok 52 - leaderboard: a new top score takes rank 0 and sets the record flag
  ---
  duration_ms: 0.08661
  ...
# Subtest: leaderboard: a zero score on an empty board is not a record
ok 53 - leaderboard: a zero score on an empty board is not a record
  ---
  duration_ms: 0.0485
  ...
# Subtest: leaderboard: keeps exactly the top 10, sorted best first
ok 54 - leaderboard: keeps exactly the top 10, sorted best first
  ---
  duration_ms: 0.29054
  ...
# Subtest: leaderboard: a run outside the top 10 is not placed and does not change the board
ok 55 - leaderboard: a run outside the top 10 is not placed and does not change the board
  ---
  duration_ms: 0.1654
  ...
# Subtest: leaderboard: tie goes to whoever got there earlier
ok 56 - leaderboard: tie goes to whoever got there earlier
  ---
  duration_ms: 0.06186
  ...
# Subtest: leaderboard: sanitize trims initials to A-Z0-9 and pads to 3
ok 57 - leaderboard: sanitize trims initials to A-Z0-9 and pads to 3
  ---
  duration_ms: 0.07809
  ...
# Subtest: leaderboard: malformed rows are dropped, corrupt JSON starts fresh
ok 58 - leaderboard: malformed rows are dropped, corrupt JSON starts fresh
  ---
  duration_ms: 0.827261
  ...
# Subtest: leaderboard: negative scores clamp to 0; top(n) and clear() work
ok 59 - leaderboard: negative scores clamp to 0; top(n) and clear() work
  ---
  duration_ms: 0.12723
  ...
# Subtest: leaderboard: compare is exported and sorts best-first then oldest-first
ok 60 - leaderboard: compare is exported and sorts best-first then oldest-first
  ---
  duration_ms: 0.05937
  ...
1..60
# tests 60
# suites 0
# pass 60
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 175.130965
PASS  all required project files exist — 22 files
PASS  every text file is valid UTF-8 — []
PASS  text files contain no NUL bytes
PASS  node --check passes for every JS module — 11 modules
PASS  every id main.js looks up exists in index.html — 37 ids
PASS  every relative ES import resolves to a file — 17 imports
PASS  every CSS url() asset is bundled locally — 5 assets
PASS  no external URL in runtime HTML/CSS/JS (only the SVG XML namespace) — 0 external URLs
PASS  no CDN / remote script or stylesheet tags — []
PASS  no eval / new Function / innerHTML in app code — []
PASS  secrets / personal data scan: 0 hits — 12 patterns × 26 files
PASS  LICENSE is an MIT license at the repository root
PASS  fonts license bundled (SIL OFL)
PASS  README has the run command at the top — top 12 lines
PASS  README has the one-command verification at the top — top 12 lines
PASS  docs/SUBMISSION.md carries every Devpost section — []
PASS  AI_SHOWCASE.md has no leftover [FILL] placeholders
PASS  SUBMISSION.md contains no [FILL] placeholders
PASS  shipped runtime (html+css+js+fonts) is under 300 KB — 247.5 KB

STATIC CHECKS: 19/19 passed
ALL STATIC CHECKS PASSED
```

```text
All unit tests and static checks passed successfully with no errors or warnings, confirming the code meets all tested criteria and constraints.
```

### Read css/style.css [1-111]

### Read js/main.js [90-790]

### Searched focus|sr-only|aria|tabindex

```text
css/style.css [54—58]
css/style.css [205—209]
css/style.css [263—267]
css/style.css [521—525]
css/style.css [573—577]
css/style.css [693—697]
css/style.css [717—721]
css/style.css [795—799]
index.html [12—19]
index.html [29—33]
index.html [105—113]
index.html [115—119]
js/main.js [123—127]
js/ui/views.js [93—97]
```

### Read css/style.css [690-810]

### Searched key(down|up|press)

```text
js/audio/sfx.js [13—17]
js/main.js [464—468]
js/main.js [717—721]
```

### Read js/main.js [200-320]

### Edited js/main.js +14

#### js/main.js

```diff
--- a/js/main.js
+++ b/js/main.js
@@ -483,6 +483,20 @@
         startSession();
       }
       break;
+    case STATES.COUNT:
+    case STATES.SHOW:
+      if (key === " " || key === "Enter") {
+        ev.preventDefault();
+        game.earlyClicks += 1;
+        showToast("TOO EARLY — WAIT UNTIL THEY VANISH", CONFIG.EARLY_CLICK_MS);
+      }
+      break;
+    case STATES.AIM:
+      if (key === " " || key === "Enter") {
+        ev.preventDefault();
+        commitRound(game.pointer);
+      }
+      break;
     case STATES.INITIALS:
       if (lower === "enter") {
         ev.preventDefault();
```

### Ran node --test tests/unit.test.mjs && python3 tests/static_checks.py

```text
TAP version 13
# Subtest: tierFor: 0 px is PERFECT 1000
ok 1 - tierFor: 0 px is PERFECT 1000
  ---
  duration_ms: 2.203822
  ...
# Subtest: tierFor: 40 px is still PERFECT (inclusive boundary)
ok 2 - tierFor: 40 px is still PERFECT (inclusive boundary)
  ---
  duration_ms: 0.07982
  ...
# Subtest: tierFor: 40.01 px is GREAT 700 (off-by-one guard)
ok 3 - tierFor: 40.01 px is GREAT 700 (off-by-one guard)
  ---
  duration_ms: 0.0598
  ...
# Subtest: tierFor: 80 px is GREAT (inclusive boundary)
ok 4 - tierFor: 80 px is GREAT (inclusive boundary)
  ---
  duration_ms: 0.06561
  ...
# Subtest: tierFor: 80.01 px is GOOD 400
ok 5 - tierFor: 80.01 px is GOOD 400
  ---
  duration_ms: 0.05521
  ...
# Subtest: tierFor: 140 px is GOOD (inclusive boundary)
ok 6 - tierFor: 140 px is GOOD (inclusive boundary)
  ---
  duration_ms: 0.03999
  ...
# Subtest: tierFor: 140.01 px is OFF TARGET 100
ok 7 - tierFor: 140.01 px is OFF TARGET 100
  ---
  duration_ms: 0.0873
  ...
# Subtest: tierFor: Infinity is a timeout (MISSED, 0)
ok 8 - tierFor: Infinity is a timeout (MISSED, 0)
  ---
  duration_ms: 0.04739
  ...
# Subtest: tierFor: NaN is a timeout (MISSED, 0)
ok 9 - tierFor: NaN is a timeout (MISSED, 0)
  ---
  duration_ms: 0.13606
  ...
# Subtest: tierFor: a huge miss is still OFF TARGET 100
ok 10 - tierFor: a huge miss is still OFF TARGET 100
  ---
  duration_ms: 0.19619
  ...
# Subtest: timeBonus: instant click caps at TIME_BONUS_MAX
ok 11 - timeBonus: instant click caps at TIME_BONUS_MAX
  ---
  duration_ms: 0.10466
  ...
# Subtest: timeBonus: linear inside the window
ok 12 - timeBonus: linear inside the window
  ---
  duration_ms: 0.03889
  ...
# Subtest: timeBonus: click at the last millisecond scores 0
ok 13 - timeBonus: click at the last millisecond scores 0
  ---
  duration_ms: 0.02967
  ...
# Subtest: timeBonus: reaction longer than the window clamps to 0
ok 14 - timeBonus: reaction longer than the window clamps to 0
  ---
  duration_ms: 0.02815
  ...
# Subtest: timeBonus: non-finite input scores 0
ok 15 - timeBonus: non-finite input scores 0
  ---
  duration_ms: 0.02655
  ...
# Subtest: scoreRound: timeout keeps 0 points and no bonus
ok 16 - scoreRound: timeout keeps 0 points and no bonus
  ---
  duration_ms: 0.07177
  ...
# Subtest: scoreRound: PERFECT + speed bonus
ok 17 - scoreRound: PERFECT + speed bonus
  ---
  duration_ms: 0.04128
  ...
# Subtest: scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40
ok 18 - scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40
  ---
  duration_ms: 0.03232
  ...
# Subtest: distance: Euclidean distance (3-4-5)
ok 19 - distance: Euclidean distance (3-4-5)
  ---
  duration_ms: 0.03906
  ...
# Subtest: distance: missing point is Infinity (never a free PERFECT)
ok 20 - distance: missing point is Infinity (never a free PERFECT)
  ---
  duration_ms: 0.02771
  ...
# Subtest: streakState: trailing nulls (unplayed rounds) keep the live streak
ok 21 - streakState: trailing nulls (unplayed rounds) keep the live streak
  ---
  duration_ms: 0.076
  ...
# Subtest: streakState: three in a row flips combo on
ok 22 - streakState: three in a row flips combo on
  ---
  duration_ms: 0.03998
  ...
# Subtest: streakState: a second-best round breaks the current streak but not the best
ok 23 - streakState: a second-best round breaks the current streak but not the best
  ---
  duration_ms: 0.730501
  ...
# Subtest: streakState: GOOD with max bonus (600) does not count toward combo
ok 24 - streakState: GOOD with max bonus (600) does not count toward combo
  ---
  duration_ms: 0.0683
  ...
# Subtest: streakState: timed-out round breaks the streak
ok 25 - streakState: timed-out round breaks the streak
  ---
  duration_ms: 0.04321
  ...
# Subtest: streakState: empty / non-array is safe
ok 26 - streakState: empty / non-array is safe
  ---
  duration_ms: 0.09525
  ...
# Subtest: finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling
ok 27 - finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling
  ---
  duration_ms: 0.1754
  ...
# Subtest: finalizeSession: two in a row is not a combo
ok 28 - finalizeSession: two in a row is not a combo
  ---
  duration_ms: 0.04815
  ...
# Subtest: finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2
ok 29 - finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2
  ---
  duration_ms: 0.04106
  ...
# Subtest: finalizeSession: unplayed rounds (clock expired) count as zero
ok 30 - finalizeSession: unplayed rounds (clock expired) count as zero
  ---
  duration_ms: 0.06833
  ...
# Subtest: finalizeSession: empty results is a zero score, no crash
ok 31 - finalizeSession: empty results is a zero score, no crash
  ---
  duration_ms: 0.04429
  ...
# Subtest: finalizeSession: non-array/non-object input is safe
ok 32 - finalizeSession: non-array/non-object input is safe
  ---
  duration_ms: 0.03513
  ...
# Subtest: gradeFor: every grade threshold
ok 33 - gradeFor: every grade threshold
  ---
  duration_ms: 0.03407
  ...
# Subtest: config: a worst-case full session fits inside the 30-second match clock
ok 34 - config: a worst-case full session fits inside the 30-second match clock
  ---
  duration_ms: 0.08586
  ...
# Subtest: config: six rounds with the documented enemy curve
ok 35 - config: six rounds with the documented enemy curve
  ---
  duration_ms: 0.09585
  ...
# Subtest: config: session is 30 s, idle reset 15 s, top 10
ok 36 - config: session is 30 s, idle reset 15 s, top 10
  ---
  duration_ms: 0.02833
  ...
# Subtest: config: tiers and grades are ordered as documented
ok 37 - config: tiers and grades are ordered as documented
  ---
  duration_ms: 0.0572
  ...
# Subtest: buildSession: same seed → identical six rounds (replayable demo)
ok 38 - buildSession: same seed → identical six rounds (replayable demo)
  ---
  duration_ms: 0.460231
  ...
# Subtest: buildSession: different seeds produce different layouts
ok 39 - buildSession: different seeds produce different layouts
  ---
  duration_ms: 0.11866
  ...
# Subtest: buildSession: enemy counts and timings follow CONFIG.ROUNDS
ok 40 - buildSession: enemy counts and timings follow CONFIG.ROUNDS
  ---
  duration_ms: 0.06368
  ...
# Subtest: buildSession: every target stays inside its zone and the playfield
ok 41 - buildSession: every target stays inside its zone and the playfield
  ---
  duration_ms: 0.888951
  ...
# Subtest: buildSession: centroid is the exact centre of mass of the targets
ok 42 - buildSession: centroid is the exact centre of mass of the targets
  ---
  duration_ms: 0.07631
  ...
# Subtest: buildSession: seed 0 is accepted and deterministic
ok 43 - buildSession: seed 0 is accepted and deterministic
  ---
  duration_ms: 0.08242
  ...
# Subtest: buildDemoRound: two enemies, 600 ms flash, 2000 ms window
ok 44 - buildDemoRound: two enemies, 600 ms flash, 2000 ms window
  ---
  duration_ms: 0.05038
  ...
# Subtest: mulberry32: deterministic in [0, 1)
ok 45 - mulberry32: deterministic in [0, 1)
  ---
  duration_ms: 0.16259
  ...
# Subtest: randomSeed: returns an unsigned 32-bit integer
ok 46 - randomSeed: returns an unsigned 32-bit integer
  ---
  duration_ms: 0.06438
  ...
# Subtest: pick / range helpers stay in bounds
ok 47 - pick / range helpers stay in bounds
  ---
  duration_ms: 0.07977
  ...
# Subtest: map: zones and lanes are internally consistent
ok 48 - map: zones and lanes are internally consistent
  ---
  duration_ms: 0.0972
  ...
# Subtest: leaderboard: empty board loads [] and bestScore null
ok 49 - leaderboard: empty board loads [] and bestScore null
  ---
  duration_ms: 0.43035
  ...
# Subtest: leaderboard: first submission is placed, recorded and persisted
ok 50 - leaderboard: first submission is placed, recorded and persisted
  ---
  duration_ms: 3.954283
  ...
# Subtest: leaderboard: second lower score is ranked but not a record
ok 51 - leaderboard: second lower score is ranked but not a record
  ---
  duration_ms: 0.17426
  ...
# Subtest: leaderboard: a new top score takes rank 0 and sets the record flag
ok 52 - leaderboard: a new top score takes rank 0 and sets the record flag
  ---
  duration_ms: 0.08615
  ...
# Subtest: leaderboard: a zero score on an empty board is not a record
ok 53 - leaderboard: a zero score on an empty board is not a record
  ---
  duration_ms: 0.04002
  ...
# Subtest: leaderboard: keeps exactly the top 10, sorted best first
ok 54 - leaderboard: keeps exactly the top 10, sorted best first
  ---
  duration_ms: 0.266481
  ...
# Subtest: leaderboard: a run outside the top 10 is not placed and does not change the board
ok 55 - leaderboard: a run outside the top 10 is not placed and does not change the board
  ---
  duration_ms: 0.18218
  ...
# Subtest: leaderboard: tie goes to whoever got there earlier
ok 56 - leaderboard: tie goes to whoever got there earlier
  ---
  duration_ms: 0.05742
  ...
# Subtest: leaderboard: sanitize trims initials to A-Z0-9 and pads to 3
ok 57 - leaderboard: sanitize trims initials to A-Z0-9 and pads to 3
  ---
  duration_ms: 0.05908
  ...
# Subtest: leaderboard: malformed rows are dropped, corrupt JSON starts fresh
ok 58 - leaderboard: malformed rows are dropped, corrupt JSON starts fresh
  ---
  duration_ms: 0.10168
  ...
# Subtest: leaderboard: negative scores clamp to 0; top(n) and clear() work
ok 59 - leaderboard: negative scores clamp to 0; top(n) and clear() work
  ---
  duration_ms: 0.0953
  ...
# Subtest: leaderboard: compare is exported and sorts best-first then oldest-first
ok 60 - leaderboard: compare is exported and sorts best-first then oldest-first
  ---
  duration_ms: 0.04668
  ...
1..60
# tests 60
# suites 0
# pass 60
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 152.292549
PASS  all required project files exist — 22 files
PASS  every text file is valid UTF-8 — []
PASS  text files contain no NUL bytes
PASS  node --check passes for every JS module — 11 modules
PASS  every id main.js looks up exists in index.html — 37 ids
PASS  every relative ES import resolves to a file — 17 imports
PASS  every CSS url() asset is bundled locally — 5 assets
PASS  no external URL in runtime HTML/CSS/JS (only the SVG XML namespace) — 0 external URLs
PASS  no CDN / remote script or stylesheet tags — []
PASS  no eval / new Function / innerHTML in app code — []
PASS  secrets / personal data scan: 0 hits — 12 patterns × 27 files
PASS  LICENSE is an MIT license at the repository root
PASS  fonts license bundled (SIL OFL)
PASS  README has the run command at the top — top 12 lines
PASS  README has the one-command verification at the top — top 12 lines
PASS  docs/SUBMISSION.md carries every Devpost section — []
PASS  AI_SHOWCASE.md has no leftover [FILL] placeholders
PASS  SUBMISSION.md contains no [FILL] placeholders
PASS  shipped runtime (html+css+js+fonts) is under 300 KB — 247.9 KB

STATIC CHECKS: 19/19 passed
ALL STATIC CHECKS PASSED
```

```text
All unit tests passed successfully with full coverage, and all static checks were completed without any errors or warnings.
```

### Ran git diff

```text
diff --git a/docs/SUBMISSION_FINAL.md b/docs/SUBMISSION_FINAL.md
index 6689c8f..459ece3 100644
--- a/docs/SUBMISSION_FINAL.md
+++ b/docs/SUBMISSION_FINAL.md
@@ -156,7 +156,7 @@ Open the live link and click once. Click once anywhere to start: six flashes, on
 
 ## JetBrains licence codes — verified 2026-12-28 21:45 KST (read-only Gmail check)
 
-- **Thread:** `1a2ab85123215a01` — From `Devpost Credits` (Devpost), Fri 2026-12-25 04:45:54 UTC = **13:45 KST**, subject "Cloud9 x JetBrains Hackathon - Welcome & AI Credits", unread / inbox.
+- **Thread:** `1a2ab85123215a01` — From `Devpost Credits` (Devpost), Fri 2026-12-25 04:45:54 UTC = **13:45 KST**, subject "Cloud9 x JetBrains Hackathon - Welcome & AI Credits", unread / inbox.
 - **Contents:** two codes — one **All Products Pack** code, one **AI Ultimate** code. The code values are deliberately **not** written to this file, the repository, the report or any log; they stay in the email only.
 - **Term:** the email says each code gives **2 months of access** to All Products Pack and JetBrains Air via AI Ultimate, including the AI Coding Agent **Junie**. The email states **no fixed expiry date** for redeeming the codes.
 - **Activation condition (from the email):** AI Ultimate needs an existing JetBrains IDE licence, an All Products Pack licence, or trial / EAP access; student licences are not valid. Redeem the All Products Pack code first.
diff --git a/js/main.js b/js/main.js
index 7d7cc40..4f23153 100644
--- a/js/main.js
+++ b/js/main.js
@@ -483,6 +483,20 @@ function onKeyDown(ev) {
         startSession();
       }
       break;
+    case STATES.COUNT:
+    case STATES.SHOW:
+      if (key === " " || key === "Enter") {
+        ev.preventDefault();
+        game.earlyClicks += 1;
+        showToast("TOO EARLY — WAIT UNTIL THEY VANISH", CONFIG.EARLY_CLICK_MS);
+      }
+      break;
+    case STATES.AIM:
+      if (key === " " || key === "Enter") {
+        ev.preventDefault();
+        commitRound(game.pointer);
+      }
+      break;
     case STATES.INITIALS:
       if (lower === "enter") {
         ev.preventDefault();
```

```text
A code change was made to handle specific key events in the AIM state, allowing space or Enter keys to trigger a commit action.
```

### Ran git checkout docs/SUBMISSION_FINAL.md

```text
Updated 1 path from the index
```

```text
The specified file was successfully checked out and updated from the index.
```

### Ran git status

```text
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   js/main.js

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.output.txt

no changes added to commit (use "git add" and/or "git commit -a")
```

```text
The repository has unstaged modifications in one file and one untracked file, with no changes currently staged for commit.
```

### Ran rm -f .output.txt

```text
The specified file was successfully deleted without any errors.
```

### Failed to run node --test tests/unit.test.mjs && python3 tests/static_checks.py

```text
TAP version 13
# Subtest: tierFor: 0 px is PERFECT 1000
ok 1 - tierFor: 0 px is PERFECT 1000
  ---
  duration_ms: 2.210111
  ...
# Subtest: tierFor: 40 px is still PERFECT (inclusive boundary)
ok 2 - tierFor: 40 px is still PERFECT (inclusive boundary)
  ---
  duration_ms: 0.08089
  ...
# Subtest: tierFor: 40.01 px is GREAT 700 (off-by-one guard)
ok 3 - tierFor: 40.01 px is GREAT 700 (off-by-one guard)
  ---
  duration_ms: 0.05661
  ...
# Subtest: tierFor: 80 px is GREAT (inclusive boundary)
ok 4 - tierFor: 80 px is GREAT (inclusive boundary)
  ---
  duration_ms: 0.05083
  ...
# Subtest: tierFor: 80.01 px is GOOD 400
ok 5 - tierFor: 80.01 px is GOOD 400
  ---
  duration_ms: 0.07031
  ...
# Subtest: tierFor: 140 px is GOOD (inclusive boundary)
ok 6 - tierFor: 140 px is GOOD (inclusive boundary)
  ---
  duration_ms: 0.039891
  ...
# Subtest: tierFor: 140.01 px is OFF TARGET 100
ok 7 - tierFor: 140.01 px is OFF TARGET 100
  ---
  duration_ms: 0.09032
  ...
# Subtest: tierFor: Infinity is a timeout (MISSED, 0)
ok 8 - tierFor: Infinity is a timeout (MISSED, 0)
  ---
  duration_ms: 0.04899
  ...
# Subtest: tierFor: NaN is a timeout (MISSED, 0)
ok 9 - tierFor: NaN is a timeout (MISSED, 0)
  ---
  duration_ms: 0.13847
  ...
# Subtest: tierFor: a huge miss is still OFF TARGET 100
ok 10 - tierFor: a huge miss is still OFF TARGET 100
  ---
  duration_ms: 0.19743
  ...
# Subtest: timeBonus: instant click caps at TIME_BONUS_MAX
ok 11 - timeBonus: instant click caps at TIME_BONUS_MAX
  ---
  duration_ms: 0.10416
  ...
# Subtest: timeBonus: linear inside the window
ok 12 - timeBonus: linear inside the window
  ---
  duration_ms: 0.03842
  ...
# Subtest: timeBonus: click at the last millisecond scores 0
ok 13 - timeBonus: click at the last millisecond scores 0
  ---
  duration_ms: 0.02671
  ...
# Subtest: timeBonus: reaction longer than the window clamps to 0
ok 14 - timeBonus: reaction longer than the window clamps to 0
  ---
  duration_ms: 0.02187
  ...
# Subtest: timeBonus: non-finite input scores 0
ok 15 - timeBonus: non-finite input scores 0
  ---
  duration_ms: 0.02538
  ...
# Subtest: scoreRound: timeout keeps 0 points and no bonus
ok 16 - scoreRound: timeout keeps 0 points and no bonus
  ---
  duration_ms: 0.06454
  ...
# Subtest: scoreRound: PERFECT + speed bonus
ok 17 - scoreRound: PERFECT + speed bonus
  ---
  duration_ms: 0.04438
  ...
# Subtest: scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40
ok 18 - scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40
  ---
  duration_ms: 0.03251
  ...
# Subtest: distance: Euclidean distance (3-4-5)
ok 19 - distance: Euclidean distance (3-4-5)
  ---
  duration_ms: 0.0384
  ...
# Subtest: distance: missing point is Infinity (never a free PERFECT)
ok 20 - distance: missing point is Infinity (never a free PERFECT)
  ---
  duration_ms: 0.03012
  ...
# Subtest: streakState: trailing nulls (unplayed rounds) keep the live streak
ok 21 - streakState: trailing nulls (unplayed rounds) keep the live streak
  ---
  duration_ms: 0.077
  ...
# Subtest: streakState: three in a row flips combo on
ok 22 - streakState: three in a row flips combo on
  ---
  duration_ms: 0.04039
  ...
# Subtest: streakState: a second-best round breaks the current streak but not the best
ok 23 - streakState: a second-best round breaks the current streak but not the best
  ---
  duration_ms: 0.03916
  ...
# Subtest: streakState: GOOD with max bonus (600) does not count toward combo
ok 24 - streakState: GOOD with max bonus (600) does not count toward combo
  ---
  duration_ms: 0.581021
  ...
# Subtest: streakState: timed-out round breaks the streak
ok 25 - streakState: timed-out round breaks the streak
  ---
  duration_ms: 0.05096
  ...
# Subtest: streakState: empty / non-array is safe
ok 26 - streakState: empty / non-array is safe
  ---
  duration_ms: 0.09422
  ...
# Subtest: finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling
ok 27 - finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling
  ---
  duration_ms: 0.20162
  ...
# Subtest: finalizeSession: two in a row is not a combo
ok 28 - finalizeSession: two in a row is not a combo
  ---
  duration_ms: 0.0489
  ...
# Subtest: finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2
ok 29 - finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2
  ---
  duration_ms: 0.0385
  ...
# Subtest: finalizeSession: unplayed rounds (clock expired) count as zero
ok 30 - finalizeSession: unplayed rounds (clock expired) count as zero
  ---
  duration_ms: 0.07041
  ...
# Subtest: finalizeSession: empty results is a zero score, no crash
ok 31 - finalizeSession: empty results is a zero score, no crash
  ---
  duration_ms: 0.04118
  ...
# Subtest: finalizeSession: non-array/non-object input is safe
ok 32 - finalizeSession: non-array/non-object input is safe
  ---
  duration_ms: 0.03486
  ...
# Subtest: gradeFor: every grade threshold
ok 33 - gradeFor: every grade threshold
  ---
  duration_ms: 0.04035
  ...
# Subtest: config: a worst-case full session fits inside the 30-second match clock
ok 34 - config: a worst-case full session fits inside the 30-second match clock
  ---
  duration_ms: 0.06437
  ...
# Subtest: config: six rounds with the documented enemy curve
ok 35 - config: six rounds with the documented enemy curve
  ---
  duration_ms: 0.09188
  ...
# Subtest: config: session is 30 s, idle reset 15 s, top 10
ok 36 - config: session is 30 s, idle reset 15 s, top 10
  ---
  duration_ms: 0.029361
  ...
# Subtest: config: tiers and grades are ordered as documented
ok 37 - config: tiers and grades are ordered as documented
  ---
  duration_ms: 0.0602
  ...
# Subtest: buildSession: same seed → identical six rounds (replayable demo)
ok 38 - buildSession: same seed → identical six rounds (replayable demo)
  ---
  duration_ms: 0.42524
  ...
# Subtest: buildSession: different seeds produce different layouts
ok 39 - buildSession: different seeds produce different layouts
  ---
  duration_ms: 0.11094
  ...
# Subtest: buildSession: enemy counts and timings follow CONFIG.ROUNDS
ok 40 - buildSession: enemy counts and timings follow CONFIG.ROUNDS
  ---
  duration_ms: 0.05926
  ...
# Subtest: buildSession: every target stays inside its zone and the playfield
ok 41 - buildSession: every target stays inside its zone and the playfield
  ---
  duration_ms: 0.919531
  ...
# Subtest: buildSession: centroid is the exact centre of mass of the targets
ok 42 - buildSession: centroid is the exact centre of mass of the targets
  ---
  duration_ms: 0.07913
  ...
# Subtest: buildSession: seed 0 is accepted and deterministic
ok 43 - buildSession: seed 0 is accepted and deterministic
  ---
  duration_ms: 0.08482
  ...
# Subtest: buildDemoRound: two enemies, 600 ms flash, 2000 ms window
ok 44 - buildDemoRound: two enemies, 600 ms flash, 2000 ms window
  ---
  duration_ms: 0.04823
  ...
# Subtest: mulberry32: deterministic in [0, 1)
ok 45 - mulberry32: deterministic in [0, 1)
  ---
  duration_ms: 0.160791
  ...
# Subtest: randomSeed: returns an unsigned 32-bit integer
ok 46 - randomSeed: returns an unsigned 32-bit integer
  ---
  duration_ms: 0.06563
  ...
# Subtest: pick / range helpers stay in bounds
ok 47 - pick / range helpers stay in bounds
  ---
  duration_ms: 0.07762
  ...
# Subtest: map: zones and lanes are internally consistent
ok 48 - map: zones and lanes are internally consistent
  ---
  duration_ms: 0.10717
  ...
# Subtest: leaderboard: empty board loads [] and bestScore null
ok 49 - leaderboard: empty board loads [] and bestScore null
  ---
  duration_ms: 0.1069
  ...
# Subtest: leaderboard: first submission is placed, recorded and persisted
ok 50 - leaderboard: first submission is placed, recorded and persisted
  ---
  duration_ms: 4.529253
  ...
# Subtest: leaderboard: second lower score is ranked but not a record
ok 51 - leaderboard: second lower score is ranked but not a record
  ---
  duration_ms: 0.17209
  ...
# Subtest: leaderboard: a new top score takes rank 0 and sets the record flag
ok 52 - leaderboard: a new top score takes rank 0 and sets the record flag
  ---
  duration_ms: 0.08656
  ...
# Subtest: leaderboard: a zero score on an empty board is not a record
ok 53 - leaderboard: a zero score on an empty board is not a record
  ---
  duration_ms: 0.04094
  ...
# Subtest: leaderboard: keeps exactly the top 10, sorted best first
ok 54 - leaderboard: keeps exactly the top 10, sorted best first
  ---
  duration_ms: 0.271641
  ...
# Subtest: leaderboard: a run outside the top 10 is not placed and does not change the board
ok 55 - leaderboard: a run outside the top 10 is not placed and does not change the board
  ---
  duration_ms: 0.18068
  ...
# Subtest: leaderboard: tie goes to whoever got there earlier
ok 56 - leaderboard: tie goes to whoever got there earlier
  ---
  duration_ms: 0.062
  ...
# Subtest: leaderboard: sanitize trims initials to A-Z0-9 and pads to 3
ok 57 - leaderboard: sanitize trims initials to A-Z0-9 and pads to 3
  ---
  duration_ms: 0.06218
  ...
# Subtest: leaderboard: malformed rows are dropped, corrupt JSON starts fresh
ok 58 - leaderboard: malformed rows are dropped, corrupt JSON starts fresh
  ---
  duration_ms: 0.09865
  ...
# Subtest: leaderboard: negative scores clamp to 0; top(n) and clear() work
ok 59 - leaderboard: negative scores clamp to 0; top(n) and clear() work
  ---
  duration_ms: 0.09706
  ...
# Subtest: leaderboard: compare is exported and sorts best-first then oldest-first
ok 60 - leaderboard: compare is exported and sorts best-first then oldest-first
  ---
  duration_ms: 0.04713
  ...
1..60
# tests 60
# suites 0
# pass 60
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 451.891723
PASS  all required project files exist — 22 files
PASS  every text file is valid UTF-8 — []
PASS  text files contain no NUL bytes
PASS  node --check passes for every JS module — 11 modules
PASS  every id main.js looks up exists in index.html — 37 ids
PASS  every relative ES import resolves to a file — 17 imports
PASS  every CSS url() asset is bundled locally — 5 assets
PASS  no external URL in runtime HTML/CSS/JS (only the SVG XML namespace) — 0 external URLs
PASS  no CDN / remote script or stylesheet tags — []
PASS  no eval / new Function / innerHTML in app code — []
FAIL  secrets / personal data scan: 0 hits — docs/SUBMISSION_FINAL.md [email] (address redacted)
PASS  LICENSE is an MIT license at the repository root
PASS  fonts license bundled (SIL OFL)
PASS  README has the run command at the top — top 12 lines
PASS  README has the one-command verification at the top — top 12 lines
PASS  docs/SUBMISSION.md carries every Devpost section — []
PASS  AI_SHOWCASE.md has no leftover [FILL] placeholders
PASS  SUBMISSION.md contains no [FILL] placeholders
PASS  shipped runtime (html+css+js+fonts) is under 300 KB — 247.9 KB

STATIC CHECKS: 18/19 passed
FAILED: ['secrets / personal data scan: 0 hits']
```

### Ran git log -n 3

```text
commit 2f4116c92de9dde965ba6d25a10684a58adcecf9
Author: SNAP CALL <snapcall@localhost>
Date:   Mon Dec 28 21:49:44 2026 +0900

    Docs: drop self-referencing hash from submission copy

commit f1b9a386ed199b4ef9554cdcb1ee591e99940ebc
Author: SNAP CALL <snapcall@localhost>
Date:   Mon Dec 28 21:48:32 2026 +0900

    Docs: correct HEAD hash in submission copy

commit f0d24571915c5becc32c869440b79fa7e7196605
Author: SNAP CALL <snapcall@localhost>
Date:   Mon Dec 28 21:47:16 2026 +0900

    Docs: publish URLs (GitHub Pages + repo), JetBrains code status and 2026-12-28 re-verification
```

```text
The last three commits include documentation updates related to submission copy hashes, publishing URLs, code status, and re-verification.
```

### Edited docs/SUBMISSION_FINAL.md +1 -1

#### docs/SUBMISSION_FINAL.md

```diff
--- a/docs/SUBMISSION_FINAL.md
+++ b/docs/SUBMISSION_FINAL.md
@@ -156,7 +156,7 @@
 
 ## JetBrains licence codes — verified 2026-12-28 21:45 KST (read-only Gmail check)
 
-- **Thread:** `1a2ab85123215a01` — From `Devpost Credits` (Devpost), Fri 2026-12-25 04:45:54 UTC = **13:45 KST**, subject "Cloud9 x JetBrains Hackathon - Welcome & AI Credits", unread / inbox.
+- **Thread:** `1a2ab85123215a01` — From `Devpost Credits` (Devpost), Fri 2026-12-25 04:45:54 UTC = **13:45 KST**, subject "Cloud9 x JetBrains Hackathon - Welcome & AI Credits", unread / inbox.
 - **Contents:** two codes — one **All Products Pack** code, one **AI Ultimate** code. The code values are deliberately **not** written to this file, the repository, the report or any log; they stay in the email only.
 - **Term:** the email says each code gives **2 months of access** to All Products Pack and JetBrains Air via AI Ultimate, including the AI Coding Agent **Junie**. The email states **no fixed expiry date** for redeeming the codes.
 - **Activation condition (from the email):** AI Ultimate needs an existing JetBrains IDE licence, an All Products Pack licence, or trial / EAP access; student licences are not valid. Redeem the All Products Pack code first.
```

### Ran rm -f .output.txt && node --test tests/unit.test.mjs && python3 tests/static_checks.py

```text
TAP version 13
# Subtest: tierFor: 0 px is PERFECT 1000
ok 1 - tierFor: 0 px is PERFECT 1000
  ---
  duration_ms: 2.403802
  ...
# Subtest: tierFor: 40 px is still PERFECT (inclusive boundary)
ok 2 - tierFor: 40 px is still PERFECT (inclusive boundary)
  ---
  duration_ms: 0.0916
  ...
# Subtest: tierFor: 40.01 px is GREAT 700 (off-by-one guard)
ok 3 - tierFor: 40.01 px is GREAT 700 (off-by-one guard)
  ---
  duration_ms: 0.06074
  ...
# Subtest: tierFor: 80 px is GREAT (inclusive boundary)
ok 4 - tierFor: 80 px is GREAT (inclusive boundary)
  ---
  duration_ms: 0.05507
  ...
# Subtest: tierFor: 80.01 px is GOOD 400
ok 5 - tierFor: 80.01 px is GOOD 400
  ---
  duration_ms: 0.05931
  ...
# Subtest: tierFor: 140 px is GOOD (inclusive boundary)
ok 6 - tierFor: 140 px is GOOD (inclusive boundary)
  ---
  duration_ms: 0.0428
  ...
# Subtest: tierFor: 140.01 px is OFF TARGET 100
ok 7 - tierFor: 140.01 px is OFF TARGET 100
  ---
  duration_ms: 0.11026
  ...
# Subtest: tierFor: Infinity is a timeout (MISSED, 0)
ok 8 - tierFor: Infinity is a timeout (MISSED, 0)
  ---
  duration_ms: 0.0517
  ...
# Subtest: tierFor: NaN is a timeout (MISSED, 0)
ok 9 - tierFor: NaN is a timeout (MISSED, 0)
  ---
  duration_ms: 0.1624
  ...
# Subtest: tierFor: a huge miss is still OFF TARGET 100
ok 10 - tierFor: a huge miss is still OFF TARGET 100
  ---
  duration_ms: 0.391701
  ...
# Subtest: timeBonus: instant click caps at TIME_BONUS_MAX
ok 11 - timeBonus: instant click caps at TIME_BONUS_MAX
  ---
  duration_ms: 0.24517
  ...
# Subtest: timeBonus: linear inside the window
ok 12 - timeBonus: linear inside the window
  ---
  duration_ms: 0.07295
  ...
# Subtest: timeBonus: click at the last millisecond scores 0
ok 13 - timeBonus: click at the last millisecond scores 0
  ---
  duration_ms: 0.03166
  ...
# Subtest: timeBonus: reaction longer than the window clamps to 0
ok 14 - timeBonus: reaction longer than the window clamps to 0
  ---
  duration_ms: 0.02552
  ...
# Subtest: timeBonus: non-finite input scores 0
ok 15 - timeBonus: non-finite input scores 0
  ---
  duration_ms: 0.02728
  ...
# Subtest: scoreRound: timeout keeps 0 points and no bonus
ok 16 - scoreRound: timeout keeps 0 points and no bonus
  ---
  duration_ms: 0.07565
  ...
# Subtest: scoreRound: PERFECT + speed bonus
ok 17 - scoreRound: PERFECT + speed bonus
  ---
  duration_ms: 0.06097
  ...
# Subtest: scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40
ok 18 - scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40
  ---
  duration_ms: 0.05342
  ...
# Subtest: distance: Euclidean distance (3-4-5)
ok 19 - distance: Euclidean distance (3-4-5)
  ---
  duration_ms: 0.0548
  ...
# Subtest: distance: missing point is Infinity (never a free PERFECT)
ok 20 - distance: missing point is Infinity (never a free PERFECT)
  ---
  duration_ms: 0.04928
  ...
# Subtest: streakState: trailing nulls (unplayed rounds) keep the live streak
ok 21 - streakState: trailing nulls (unplayed rounds) keep the live streak
  ---
  duration_ms: 0.09964
  ...
# Subtest: streakState: three in a row flips combo on
ok 22 - streakState: three in a row flips combo on
  ---
  duration_ms: 0.058401
  ...
# Subtest: streakState: a second-best round breaks the current streak but not the best
ok 23 - streakState: a second-best round breaks the current streak but not the best
  ---
  duration_ms: 0.05547
  ...
# Subtest: streakState: GOOD with max bonus (600) does not count toward combo
ok 24 - streakState: GOOD with max bonus (600) does not count toward combo
  ---
  duration_ms: 0.57216
  ...
# Subtest: streakState: timed-out round breaks the streak
ok 25 - streakState: timed-out round breaks the streak
  ---
  duration_ms: 0.06636
  ...
# Subtest: streakState: empty / non-array is safe
ok 26 - streakState: empty / non-array is safe
  ---
  duration_ms: 0.11152
  ...
# Subtest: finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling
ok 27 - finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling
  ---
  duration_ms: 0.19198
  ...
# Subtest: finalizeSession: two in a row is not a combo
ok 28 - finalizeSession: two in a row is not a combo
  ---
  duration_ms: 0.04846
  ...
# Subtest: finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2
ok 29 - finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2
  ---
  duration_ms: 0.03772
  ...
# Subtest: finalizeSession: unplayed rounds (clock expired) count as zero
ok 30 - finalizeSession: unplayed rounds (clock expired) count as zero
  ---
  duration_ms: 0.08486
  ...
# Subtest: finalizeSession: empty results is a zero score, no crash
ok 31 - finalizeSession: empty results is a zero score, no crash
  ---
  duration_ms: 0.05172
  ...
# Subtest: finalizeSession: non-array/non-object input is safe
ok 32 - finalizeSession: non-array/non-object input is safe
  ---
  duration_ms: 0.03646
  ...
# Subtest: gradeFor: every grade threshold
ok 33 - gradeFor: every grade threshold
  ---
  duration_ms: 0.037911
  ...
# Subtest: config: a worst-case full session fits inside the 30-second match clock
ok 34 - config: a worst-case full session fits inside the 30-second match clock
  ---
  duration_ms: 0.08273
  ...
# Subtest: config: six rounds with the documented enemy curve
ok 35 - config: six rounds with the documented enemy curve
  ---
  duration_ms: 0.11432
  ...
# Subtest: config: session is 30 s, idle reset 15 s, top 10
ok 36 - config: session is 30 s, idle reset 15 s, top 10
  ---
  duration_ms: 0.03
  ...
# Subtest: config: tiers and grades are ordered as documented
ok 37 - config: tiers and grades are ordered as documented
  ---
  duration_ms: 0.06494
  ...
# Subtest: buildSession: same seed → identical six rounds (replayable demo)
ok 38 - buildSession: same seed → identical six rounds (replayable demo)
  ---
  duration_ms: 0.45999
  ...
# Subtest: buildSession: different seeds produce different layouts
ok 39 - buildSession: different seeds produce different layouts
  ---
  duration_ms: 0.11961
  ...
# Subtest: buildSession: enemy counts and timings follow CONFIG.ROUNDS
ok 40 - buildSession: enemy counts and timings follow CONFIG.ROUNDS
  ---
  duration_ms: 0.05862
  ...
# Subtest: buildSession: every target stays inside its zone and the playfield
ok 41 - buildSession: every target stays inside its zone and the playfield
  ---
  duration_ms: 1.519781
  ...
# Subtest: buildSession: centroid is the exact centre of mass of the targets
ok 42 - buildSession: centroid is the exact centre of mass of the targets
  ---
  duration_ms: 0.11646
  ...
# Subtest: buildSession: seed 0 is accepted and deterministic
ok 43 - buildSession: seed 0 is accepted and deterministic
  ---
  duration_ms: 0.130341
  ...
# Subtest: buildDemoRound: two enemies, 600 ms flash, 2000 ms window
ok 44 - buildDemoRound: two enemies, 600 ms flash, 2000 ms window
  ---
  duration_ms: 0.06772
  ...
# Subtest: mulberry32: deterministic in [0, 1)
ok 45 - mulberry32: deterministic in [0, 1)
  ---
  duration_ms: 0.214771
  ...
# Subtest: randomSeed: returns an unsigned 32-bit integer
ok 46 - randomSeed: returns an unsigned 32-bit integer
  ---
  duration_ms: 0.08101
  ...
# Subtest: pick / range helpers stay in bounds
ok 47 - pick / range helpers stay in bounds
  ---
  duration_ms: 0.11238
  ...
# Subtest: map: zones and lanes are internally consistent
ok 48 - map: zones and lanes are internally consistent
  ---
  duration_ms: 0.12776
  ...
# Subtest: leaderboard: empty board loads [] and bestScore null
ok 49 - leaderboard: empty board loads [] and bestScore null
  ---
  duration_ms: 0.12253
  ...
# Subtest: leaderboard: first submission is placed, recorded and persisted
ok 50 - leaderboard: first submission is placed, recorded and persisted
  ---
  duration_ms: 4.002043
  ...
# Subtest: leaderboard: second lower score is ranked but not a record
ok 51 - leaderboard: second lower score is ranked but not a record
  ---
  duration_ms: 0.18802
  ...
# Subtest: leaderboard: a new top score takes rank 0 and sets the record flag
ok 52 - leaderboard: a new top score takes rank 0 and sets the record flag
  ---
  duration_ms: 0.08406
  ...
# Subtest: leaderboard: a zero score on an empty board is not a record
ok 53 - leaderboard: a zero score on an empty board is not a record
  ---
  duration_ms: 0.04232
  ...
# Subtest: leaderboard: keeps exactly the top 10, sorted best first
ok 54 - leaderboard: keeps exactly the top 10, sorted best first
  ---
  duration_ms: 0.33415
  ...
# Subtest: leaderboard: a run outside the top 10 is not placed and does not change the board
ok 55 - leaderboard: a run outside the top 10 is not placed and does not change the board
  ---
  duration_ms: 0.1686
  ...
# Subtest: leaderboard: tie goes to whoever got there earlier
ok 56 - leaderboard: tie goes to whoever got there earlier
  ---
  duration_ms: 0.076701
  ...
# Subtest: leaderboard: sanitize trims initials to A-Z0-9 and pads to 3
ok 57 - leaderboard: sanitize trims initials to A-Z0-9 and pads to 3
  ---
  duration_ms: 0.06404
  ...
# Subtest: leaderboard: malformed rows are dropped, corrupt JSON starts fresh
ok 58 - leaderboard: malformed rows are dropped, corrupt JSON starts fresh
  ---
  duration_ms: 0.10138
  ...
# Subtest: leaderboard: negative scores clamp to 0; top(n) and clear() work
ok 59 - leaderboard: negative scores clamp to 0; top(n) and clear() work
  ---
  duration_ms: 0.11349
  ...
# Subtest: leaderboard: compare is exported and sorts best-first then oldest-first
ok 60 - leaderboard: compare is exported and sorts best-first then oldest-first
  ---
  duration_ms: 0.04924
  ...
1..60
# tests 60
# suites 0
# pass 60
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 591.165623
PASS  all required project files exist — 22 files
PASS  every text file is valid UTF-8 — []
PASS  text files contain no NUL bytes
PASS  node --check passes for every JS module — 11 modules
PASS  every id main.js looks up exists in index.html — 37 ids
PASS  every relative ES import resolves to a file — 17 imports
PASS  every CSS url() asset is bundled locally — 5 assets
PASS  no external URL in runtime HTML/CSS/JS (only the SVG XML namespace) — 0 external URLs
PASS  no CDN / remote script or stylesheet tags — []
PASS  no eval / new Function / innerHTML in app code — []
PASS  secrets / personal data scan: 0 hits — 12 patterns × 26 files
PASS  LICENSE is an MIT license at the repository root
PASS  fonts license bundled (SIL OFL)
PASS  README has the run command at the top — top 12 lines
PASS  README has the one-command verification at the top — top 12 lines
PASS  docs/SUBMISSION.md carries every Devpost section — []
PASS  AI_SHOWCASE.md has no leftover [FILL] placeholders
PASS  SUBMISSION.md contains no [FILL] placeholders
PASS  shipped runtime (html+css+js+fonts) is under 300 KB — 247.9 KB

STATIC CHECKS: 19/19 passed
ALL STATIC CHECKS PASSED
```

```text
All unit tests passed with zero failures, and all static checks were successfully completed without errors or warnings.
```

### Ran rm -f .output.txt && git status

```text
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   docs/SUBMISSION_FINAL.md
	modified:   js/main.js

no changes added to commit (use "git add" and/or "git commit -a")
```

```text
The branch is up to date with the remote, and there are two modified files with changes not yet staged for commit.
```
