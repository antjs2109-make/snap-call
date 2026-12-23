/**
 * SNAP CALL — pure-logic unit tests (Node's built-in test runner, zero deps).
 *
 *   node --test tests/unit.test.mjs
 *
 * Covers the rules a player feels: tier boundaries, speed bonus, combo, grades,
 * deterministic round generation, the 30-second budget, and leaderboard storage.
 */
import test from "node:test";
import assert from "node:assert/strict";

import { CONFIG, STATES } from "../js/config.js";
import {
  tierFor, timeBonus, scoreRound, distance, streakState, finalizeSession, gradeFor,
} from "../js/game/scoring.js";
import { buildSession, buildDemoRound } from "../js/game/session.js";
import { mulberry32, randomSeed, pick, range } from "../js/game/rng.js";
import { ZONES, PLAYFIELD, zoneById, LANES, ZONE_CENTERS } from "../js/render/map.js";
import * as Leaderboard from "../js/store/leaderboard.js";

// ---------------------------------------------------------------- mock storage
function makeStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}
function freshBoard() {
  globalThis.localStorage = makeStorage();
}

const result = (over = {}) => ({
  timedOut: false, tier: "PERFECT", label: "PERFECT", distancePx: 10,
  base: 1000, bonus: 150, points: 1150, ...over,
});

// ------------------------------------------------------------------- tiers
test("tierFor: 0 px is PERFECT 1000", () => {
  assert.deepEqual(tierFor(0), { tier: "PERFECT", label: "PERFECT", points: 1000 });
});

test("tierFor: 40 px is still PERFECT (inclusive boundary)", () => {
  assert.equal(tierFor(40).tier, "PERFECT");
});

test("tierFor: 40.01 px is GREAT 700 (off-by-one guard)", () => {
  assert.deepEqual(tierFor(40.01), { tier: "GREAT", label: "GREAT", points: 700 });
});

test("tierFor: 80 px is GREAT (inclusive boundary)", () => {
  assert.equal(tierFor(80).tier, "GREAT");
});

test("tierFor: 80.01 px is GOOD 400", () => {
  assert.deepEqual(tierFor(80.01), { tier: "GOOD", label: "GOOD", points: 400 });
});

test("tierFor: 140 px is GOOD (inclusive boundary)", () => {
  assert.equal(tierFor(140).tier, "GOOD");
});

test("tierFor: 140.01 px is OFF TARGET 100", () => {
  assert.deepEqual(tierFor(140.01), { tier: "OFF", label: "OFF TARGET", points: 100 });
});

test("tierFor: Infinity is a timeout (MISSED, 0)", () => {
  assert.deepEqual(tierFor(Infinity), { tier: "TIMEOUT", label: "MISSED", points: 0 });
});

test("tierFor: NaN is a timeout (MISSED, 0)", () => {
  assert.equal(tierFor(NaN).tier, "TIMEOUT");
});

test("tierFor: a huge miss is still OFF TARGET 100", () => {
  assert.equal(tierFor(1e9).points, CONFIG.SCORING.MISS_POINTS);
});

// -------------------------------------------------------------- speed bonus
test("timeBonus: instant click caps at TIME_BONUS_MAX", () => {
  assert.equal(timeBonus(0, 2500), CONFIG.SCORING.TIME_BONUS_MAX);
  assert.equal(timeBonus(0, 2000), 160);
});

test("timeBonus: linear inside the window", () => {
  assert.equal(timeBonus(1000, 2500), 120); // (1500) * 0.08
});

test("timeBonus: click at the last millisecond scores 0", () => {
  assert.equal(timeBonus(2500, 2500), 0);
});

test("timeBonus: reaction longer than the window clamps to 0", () => {
  assert.equal(timeBonus(3000, 2500), 0);
});

test("timeBonus: non-finite input scores 0", () => {
  assert.equal(timeBonus(NaN, 2500), 0);
  assert.equal(timeBonus(100, NaN), 0);
});

// -------------------------------------------------------------- scoreRound
test("scoreRound: timeout keeps 0 points and no bonus", () => {
  const r = scoreRound({ distancePx: Infinity, reactionMs: Infinity, aimMs: 2500 });
  assert.equal(r.timedOut, true);
  assert.equal(r.points, 0);
  assert.equal(r.bonus, 0);
  assert.equal(r.distancePx, null);
});

test("scoreRound: PERFECT + speed bonus", () => {
  const r = scoreRound({ distancePx: 12.4, reactionMs: 100, aimMs: 2500 });
  assert.equal(r.tier, "PERFECT");
  assert.equal(r.base, 1000);
  assert.equal(r.bonus, 192);
  assert.equal(r.points, 1192);
  assert.equal(r.distancePx, 12);
});

test("scoreRound: exactly 40 px still PERFECT, 40.4 rounds to 40", () => {
  const r = scoreRound({ distancePx: 40.4, reactionMs: 2500, aimMs: 2500 });
  assert.equal(r.tier, "PERFECT");
  assert.equal(r.distancePx, 40);
  assert.equal(r.bonus, 0);
  assert.equal(r.points, 1000);
});

// ----------------------------------------------------------------- distance
test("distance: Euclidean distance (3-4-5)", () => {
  assert.equal(distance({ x: 0, y: 0 }, { x: 3, y: 4 }), 5);
});

test("distance: missing point is Infinity (never a free PERFECT)", () => {
  assert.equal(distance(null, { x: 1, y: 1 }), Infinity);
  assert.equal(distance({ x: 1, y: 1 }, undefined), Infinity);
});

// ---------------------------------------------------------- live streak state
test("streakState: trailing nulls (unplayed rounds) keep the live streak", () => {
  const s = streakState([result(), result(), null, null, null, null]);
  assert.equal(s.streak, 2);
  assert.equal(s.bestStreak, 2);
  assert.equal(s.combo, false);
});

test("streakState: three in a row flips combo on", () => {
  const s = streakState([result(), result({ points: 800 }), result({ points: 700 }), null, null, null]);
  assert.equal(s.streak, 3);
  assert.equal(s.combo, true);
});

test("streakState: a second-best round breaks the current streak but not the best", () => {
  const s = streakState([
    result(), result(), result(), result({ tier: "GOOD", points: 500 }),
    result(), result(), null,
  ]);
  assert.equal(s.bestStreak, 3);
  assert.equal(s.streak, 2);
  assert.equal(s.combo, true);
});

test("streakState: GOOD with max bonus (600) does not count toward combo", () => {
  const goodMax = result({ tier: "GOOD", points: 600 });
  const s = streakState([goodMax, goodMax, goodMax, null, null, null]);
  assert.equal(s.bestStreak, 0);
  assert.equal(s.combo, false);
});

test("streakState: timed-out round breaks the streak", () => {
  const timedOut = result({ timedOut: true, tier: "TIMEOUT", points: 0 });
  const s = streakState([result(), result(), timedOut, result(), result(), result()]);
  assert.equal(s.streak, 3);
  assert.equal(s.bestStreak, 3);
});

test("streakState: empty / non-array is safe", () => {
  assert.deepEqual(streakState([]), { streak: 0, bestStreak: 0, combo: false });
  assert.deepEqual(streakState(null), { streak: 0, bestStreak: 0, combo: false });
});

// ---------------------------------------------------------- finalizeSession
test("finalizeSession: six PERFECT rounds with the fastest legal click hit the real 8,486 ceiling", () => {
  // A round's speed bonus is capped by its own call window: 2500 ms → 200 (the
  // cap), 2200 ms → 176, 2000 ms → 160. The old documented 8,640 assumed a
  // +200 bonus in every round, which rounds 3–6 can never reach.
  const perfect = CONFIG.ROUNDS.map((r) => scoreRound({ distancePx: 0, reactionMs: 0, aimMs: r.aimMs }));
  assert.deepEqual(perfect.map((r) => r.bonus), [200, 200, 176, 176, 160, 160]);
  assert.deepEqual(perfect.map((r) => r.points), [1200, 1200, 1176, 1176, 1160, 1160]);
  const t = finalizeSession(perfect);
  assert.equal(t.base, 7072);
  assert.equal(t.total, 8486);
  assert.equal(t.combo, true);
  assert.equal(t.comboBonus, 1414);
  assert.equal(t.multiplier, 1.2);
  assert.equal(t.played, 6);
  assert.equal(t.perfects, 6);
  assert.equal(gradeFor(t.total), "SNAP MASTER");
});

test("finalizeSession: two in a row is not a combo", () => {
  const list = [result(), result(), result({ points: 100 }), result(), result(), result({ points: 100 })];
  const t = finalizeSession(list);
  assert.equal(t.combo, false);
  assert.equal(t.multiplier, 1);
  assert.equal(t.total, t.base);
  assert.equal(t.comboBonus, 0);
});

test("finalizeSession: exactly three GREAT rounds (700) trigger the ×1.2", () => {
  const great = result({ tier: "GREAT", points: 700 });
  const low = result({ tier: "OFF", points: 100 });
  const t = finalizeSession([great, great, great, low, low, low]);
  assert.equal(t.combo, true);
  assert.equal(t.base, 2400);
  assert.equal(t.total, 2880);
  assert.equal(t.bestStreak, 3);
});

test("finalizeSession: unplayed rounds (clock expired) count as zero", () => {
  const t = finalizeSession([result(), result(), null, null, null, null], 6);
  assert.equal(t.played, 2);
  assert.equal(t.totalRounds, 6);
  assert.equal(t.base, result().points * 2);
});

test("finalizeSession: empty results is a zero score, no crash", () => {
  const t = finalizeSession([]);
  assert.equal(t.total, 0);
  assert.equal(t.base, 0);
  assert.equal(t.combo, false);
  assert.equal(t.played, 0);
  assert.equal(t.totalRounds, CONFIG.ROUNDS.length);
});

test("finalizeSession: non-array/non-object input is safe", () => {
  assert.equal(finalizeSession(null).total, 0);
  assert.equal(finalizeSession([null, undefined, result()]).base, result().points);
});

// -------------------------------------------------------------------- grades
test("gradeFor: every grade threshold", () => {
  assert.equal(gradeFor(8486), "SNAP MASTER");
  assert.equal(gradeFor(7000), "SNAP MASTER");
  assert.equal(gradeFor(6999), "CLUTCH CALL");
  assert.equal(gradeFor(5500), "CLUTCH CALL");
  assert.equal(gradeFor(5499), "SHARP CALL");
  assert.equal(gradeFor(4000), "SHARP CALL");
  assert.equal(gradeFor(3999), "STEADY HAND");
  assert.equal(gradeFor(2500), "STEADY HAND");
  assert.equal(gradeFor(2499), "WARMING UP");
  assert.equal(gradeFor(0), "WARMING UP");
  assert.equal(gradeFor(NaN), "WARMING UP");
});

// ------------------------------------------------------------- config budget
test("config: a worst-case full session fits inside the 30-second match clock", () => {
  const worst = CONFIG.ROUNDS.reduce(
    (sum, r) => sum + CONFIG.COUNT_MS + r.showMs + r.aimMs + CONFIG.RESULT_MS, 0,
  );
  assert.equal(worst, 28500);
  assert.ok(worst < CONFIG.SESSION_SECONDS * 1000);
});

test("config: six rounds with the documented enemy curve", () => {
  assert.deepEqual(CONFIG.ROUNDS.map((r) => r.enemies), [1, 2, 2, 3, 3, 4]);
  assert.deepEqual(CONFIG.ROUNDS.map((r) => r.showMs), [800, 700, 600, 600, 500, 500]);
  assert.deepEqual(CONFIG.ROUNDS.map((r) => r.aimMs), [2500, 2500, 2200, 2200, 2000, 2000]);
});

test("config: session is 30 s, idle reset 15 s, top 10", () => {
  assert.equal(CONFIG.SESSION_SECONDS, 30);
  assert.equal(CONFIG.IDLE_RESET_MS, 15000);
  assert.equal(CONFIG.LEADERBOARD_SIZE, 10);
});

test("config: tiers and grades are ordered as documented", () => {
  assert.deepEqual(CONFIG.SCORING.TIERS.map((t) => t.max), [40, 80, 140]);
  assert.deepEqual(CONFIG.SCORING.TIERS.map((t) => t.points), [1000, 700, 400]);
  const mins = CONFIG.GRADES.map((g) => g.min);
  assert.deepEqual(mins, [...mins].sort((a, b) => b - a));
  assert.equal(STATES.ATTRACT, "attract");
  assert.equal(STATES.BOARD, "board");
});

// ----------------------------------------------------------- round generation
test("buildSession: same seed → identical six rounds (replayable demo)", () => {
  const a = buildSession(20270113);
  const b = buildSession(20270113);
  assert.equal(a.length, 6);
  assert.deepEqual(a, b);
});

test("buildSession: different seeds produce different layouts", () => {
  const a = buildSession(1);
  const b = buildSession(2);
  assert.notDeepEqual(a.map((r) => r.targets), b.map((r) => r.targets));
});

test("buildSession: enemy counts and timings follow CONFIG.ROUNDS", () => {
  const rounds = buildSession(424242);
  rounds.forEach((r, i) => {
    assert.equal(r.index, i);
    assert.equal(r.enemies, CONFIG.ROUNDS[i].enemies);
    assert.equal(r.targets.length, CONFIG.ROUNDS[i].enemies);
    assert.equal(r.showMs, CONFIG.ROUNDS[i].showMs);
    assert.equal(r.aimMs, CONFIG.ROUNDS[i].aimMs);
  });
});

test("buildSession: every target stays inside its zone and the playfield", () => {
  for (let seed = 1; seed <= 40; seed += 1) {
    for (const r of buildSession(seed)) {
      const z = zoneById(r.zone);
      assert.equal(r.zone, z.id);
      for (const p of r.targets) {
        assert.ok(p.x >= z.x + 28 && p.x <= z.x + z.w - 28, `seed ${seed} x=${p.x} zone ${z.id}`);
        assert.ok(p.y >= z.y + 28 && p.y <= z.y + z.h - 28, `seed ${seed} y=${p.y} zone ${z.id}`);
        assert.ok(p.x >= PLAYFIELD.x && p.x <= PLAYFIELD.x + PLAYFIELD.w);
        assert.ok(p.y >= PLAYFIELD.y && p.y <= PLAYFIELD.y + PLAYFIELD.h);
      }
    }
  }
});

test("buildSession: centroid is the exact centre of mass of the targets", () => {
  for (const r of buildSession(987654321)) {
    const cx = r.targets.reduce((s, t) => s + t.x, 0) / r.targets.length;
    const cy = r.targets.reduce((s, t) => s + t.y, 0) / r.targets.length;
    assert.equal(r.centroid.x, cx);
    assert.equal(r.centroid.y, cy);
  }
});

test("buildSession: seed 0 is accepted and deterministic", () => {
  assert.deepEqual(buildSession(0), buildSession(0));
});

test("buildDemoRound: two enemies, 600 ms flash, 2000 ms window", () => {
  const d = buildDemoRound(7);
  assert.equal(d.enemies, 2);
  assert.equal(d.targets.length, 2);
  assert.equal(d.showMs, 600);
  assert.equal(d.aimMs, 2000);
});

// ----------------------------------------------------------------------- rng
test("mulberry32: deterministic in [0, 1)", () => {
  const a = mulberry32(12345);
  const b = mulberry32(12345);
  for (let i = 0; i < 200; i += 1) {
    const v = a();
    assert.equal(v, b());
    assert.ok(v >= 0 && v < 1);
  }
});

test("randomSeed: returns an unsigned 32-bit integer", () => {
  const s = randomSeed();
  assert.ok(Number.isInteger(s) && s >= 0 && s <= 0xffffffff);
});

test("pick / range helpers stay in bounds", () => {
  const rng = mulberry32(99);
  const list = ["a", "b", "c"];
  for (let i = 0; i < 100; i += 1) {
    assert.ok(list.includes(pick(list, rng)));
    const v = range(rng, 5, 9);
    assert.ok(v >= 5 && v <= 9);
  }
});

// ----------------------------------------------------------------------- map
test("map: zones and lanes are internally consistent", () => {
  assert.equal(ZONES.length, 4);
  assert.equal(LANES.length, 4);
  for (const [a, b] of LANES) {
    assert.ok(ZONE_CENTERS.some((z) => z.id === a));
    assert.ok(ZONE_CENTERS.some((z) => z.id === b));
  }
  assert.equal(zoneById("nope").id, ZONES[0].id);
  for (const z of ZONES) {
    assert.ok(z.x >= PLAYFIELD.x && z.x + z.w <= PLAYFIELD.x + PLAYFIELD.w, z.id);
    assert.ok(z.y >= PLAYFIELD.y && z.y + z.h <= PLAYFIELD.y + PLAYFIELD.h, z.id);
  }
});

// ----------------------------------------------------------------- leaderboard
test("leaderboard: empty board loads [] and bestScore null", () => {
  freshBoard();
  assert.deepEqual(Leaderboard.load(), []);
  assert.equal(Leaderboard.bestScore(), null);
});

test("leaderboard: first submission is placed, recorded and persisted", () => {
  freshBoard();
  const out = Leaderboard.submit({ initials: "abc", score: 1234, rounds: 6, combo: false });
  assert.equal(out.placed, true);
  assert.equal(out.rank, 0);
  assert.equal(out.record, true);
  assert.equal(out.entry.initials, "ABC");
  assert.equal(Leaderboard.load().length, 1);
  assert.equal(Leaderboard.bestScore(), 1234);
});

test("leaderboard: second lower score is ranked but not a record", () => {
  freshBoard();
  Leaderboard.submit({ initials: "AAA", score: 5000 });
  const out = Leaderboard.submit({ initials: "BBB", score: 3000 });
  assert.equal(out.placed, true);
  assert.equal(out.rank, 1);
  assert.equal(out.record, false);
  assert.deepEqual(Leaderboard.load().map((e) => e.initials), ["AAA", "BBB"]);
});

test("leaderboard: a new top score takes rank 0 and sets the record flag", () => {
  freshBoard();
  Leaderboard.submit({ initials: "AAA", score: 5000 });
  const out = Leaderboard.submit({ initials: "BBB", score: 7000 });
  assert.equal(out.rank, 0);
  assert.equal(out.record, true);
  assert.equal(Leaderboard.bestScore(), 7000);
});

test("leaderboard: a zero score on an empty board is not a record", () => {
  freshBoard();
  const out = Leaderboard.submit({ initials: "ZERO", score: 0 });
  assert.equal(out.record, false);
});

test("leaderboard: keeps exactly the top 10, sorted best first", () => {
  freshBoard();
  const scores = [1200, 9800, 4300, 1200, 7000, 3100, 8600, 5500, 2400, 6400, 1500, 9100];
  scores.forEach((score, i) => Leaderboard.submit({ initials: `P${i}`, score }));
  const entries = Leaderboard.load();
  assert.equal(entries.length, 10);
  assert.deepEqual(entries.map((e) => e.score), [9800, 9100, 8600, 7000, 6400, 5500, 4300, 3100, 2400, 1500]);
});

test("leaderboard: a run outside the top 10 is not placed and does not change the board", () => {
  freshBoard();
  for (let i = 0; i < 10; i += 1) Leaderboard.submit({ initials: `T${i}`, score: 2000 + i * 100 });
  const before = Leaderboard.load().map((e) => e.score);
  const out = Leaderboard.submit({ initials: "LOW", score: 100 });
  assert.equal(out.placed, false);
  assert.equal(out.rank, -1);
  assert.equal(out.record, false);
  assert.deepEqual(Leaderboard.load().map((e) => e.score), before);
});

test("leaderboard: tie goes to whoever got there earlier", () => {
  globalThis.localStorage = makeStorage();
  const base = Date.now();
  const rows = [
    { id: "b", initials: "BBB", score: 5000, rounds: 6, combo: false, createdAt: base + 10 },
    { id: "a", initials: "AAA", score: 5000, rounds: 6, combo: false, createdAt: base },
  ];
  localStorage.setItem(CONFIG.STORAGE.leaderboard, JSON.stringify(rows));
  assert.deepEqual(Leaderboard.load().map((e) => e.initials), ["AAA", "BBB"]);
});

test("leaderboard: sanitize trims initials to A-Z0-9 and pads to 3", () => {
  globalThis.localStorage = makeStorage();
  const rows = [
    { id: "x", initials: "a!b2c", score: "1200", createdAt: 1 },
    { id: "y", initials: "q", score: 800, createdAt: 2 },
  ];
  localStorage.setItem(CONFIG.STORAGE.leaderboard, JSON.stringify(rows));
  const [long, short] = Leaderboard.load();
  assert.equal(long.initials, "AB2");
  assert.equal(long.score, 1200);
  assert.equal(short.initials, "Q??");
});

test("leaderboard: malformed rows are dropped, corrupt JSON starts fresh", () => {
  globalThis.localStorage = makeStorage();
  const warn = console.warn;
  console.warn = () => {};
  try {
    localStorage.setItem(CONFIG.STORAGE.leaderboard, JSON.stringify([null, 5, { score: "NaN" }, { initials: "OK", score: 10 }]));
    assert.equal(Leaderboard.load().length, 1);
    localStorage.setItem(CONFIG.STORAGE.leaderboard, "{not json");
    assert.deepEqual(Leaderboard.load(), []);
    localStorage.setItem(CONFIG.STORAGE.leaderboard, JSON.stringify({ a: 1 }));
    assert.deepEqual(Leaderboard.load(), []);
  } finally {
    console.warn = warn;
  }
});

test("leaderboard: negative scores clamp to 0; top(n) and clear() work", () => {
  freshBoard();
  localStorage.setItem(CONFIG.STORAGE.leaderboard, JSON.stringify([{ initials: "NEG", score: -50, createdAt: 1 }]));
  assert.equal(Leaderboard.load()[0].score, 0);
  Leaderboard.clear();
  assert.deepEqual(Leaderboard.load(), []);
  Leaderboard.submit({ initials: "ONE", score: 300 });
  Leaderboard.submit({ initials: "TWO", score: 200 });
  assert.equal(Leaderboard.top(1).length, 1);
  assert.equal(Leaderboard.top(1)[0].initials, "ONE");
});

test("leaderboard: compare is exported and sorts best-first then oldest-first", () => {
  const rows = [
    { score: 100, createdAt: 5 },
    { score: 200, createdAt: 9 },
    { score: 200, createdAt: 2 },
  ];
  rows.sort(Leaderboard.compare);
  assert.deepEqual(rows.map((r) => [r.score, r.createdAt]), [[200, 2], [200, 9], [100, 5]]);
});
