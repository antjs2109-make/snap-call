/**
 * Scoring — pure functions, no DOM, no timers.
 * Distance in virtual px + reaction time in ms in, points out.
 */
import { CONFIG } from "../config.js";

const S = CONFIG.SCORING;

/** Distance → tier (points before the reaction bonus). */
export function tierFor(distancePx) {
  if (!Number.isFinite(distancePx)) {
    return { tier: "TIMEOUT", label: "MISSED", points: S.TIMEOUT_POINTS };
  }
  for (const t of S.TIERS) {
    if (distancePx <= t.max) return { tier: t.name, label: t.label, points: t.points };
  }
  return { tier: "OFF", label: "OFF TARGET", points: S.MISS_POINTS };
}

/** Faster reaction → more points, clamped to [0, TIME_BONUS_MAX]. */
export function timeBonus(reactionMs, aimMs) {
  if (!Number.isFinite(reactionMs) || !Number.isFinite(aimMs)) return 0;
  const raw = (aimMs - Math.max(0, reactionMs)) * S.TIME_BONUS_PER_MS;
  return Math.round(Math.max(0, Math.min(S.TIME_BONUS_MAX, raw)));
}

/**
 * One round's result.
 * @param {{distancePx:number, reactionMs:number, aimMs:number}} input
 */
export function scoreRound({ distancePx, reactionMs, aimMs }) {
  // Round first, then tier: the number on screen is exactly the number that
  // decided the tier (39.6 px shows as 40 px and is PERFECT, not a "40px GREAT").
  const shown = Number.isFinite(distancePx) ? Math.round(distancePx) : distancePx;
  const t = tierFor(shown);
  const timedOut = t.tier === "TIMEOUT";
  const bonus = timedOut ? 0 : timeBonus(reactionMs, aimMs);
  return {
    timedOut,
    tier: t.tier,
    label: t.label,
    distancePx: Number.isFinite(shown) ? shown : null,
    base: t.points,
    bonus,
    points: t.points + bonus,
  };
}

/** Euclidean distance between a click and the true group centroid. */
export function distance(a, b) {
  if (!a || !b) return Infinity;
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Live streak state: how many GREAT-or-better rounds are in a row right now,
 * and the best run so far. A null slot (round not played yet) breaks the
 * current streak but never lowers the best one.
 */
export function streakState(results) {
  const list = Array.isArray(results) ? results : [];
  let streak = 0;
  let bestStreak = 0;
  for (const r of list) {
    if (!r) break; // rounds are played in order; null = not played yet
    if (!r.timedOut && r.points >= S.COMBO_MIN_POINTS) {
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
    } else {
      streak = 0;
    }
  }
  return { streak, bestStreak, combo: bestStreak >= S.COMBO_STREAK };
}

/**
 * Session total: sum of rounds, times the streak multiplier when the player
 * lands CONFIG.SCORING.COMBO_STREAK rounds in a row at GREAT or better.
 * Missing rounds (match clock expired) count as zero.
 */
export function finalizeSession(results, totalRounds = CONFIG.ROUNDS.length) {
  const list = Array.isArray(results) ? results : [];
  const base = list.reduce((sum, r) => sum + (r ? r.points : 0), 0);
  const { bestStreak, combo } = streakState(list);
  const multiplier = combo ? S.COMBO_MULTIPLIER : 1;
  const total = Math.round(base * multiplier);

  const played = list.filter(Boolean).length;
  return {
    base,
    total,
    comboBonus: total - base,
    combo,
    bestStreak,
    multiplier,
    played,
    totalRounds,
    perfects: list.filter((r) => r && r.tier === "PERFECT").length,
  };
}

export function gradeFor(total) {
  const g = CONFIG.GRADES.find((entry) => total >= entry.min);
  return g ? g.label : CONFIG.GRADES[CONFIG.GRADES.length - 1].label;
}
