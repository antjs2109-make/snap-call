/**
 * Round/session generation. Deterministic for a given seed.
 * Enemies always cluster inside ONE zone, so the group centroid is a place a
 * player can actually remember and call out ("two on A, tight").
 */
import { CONFIG } from "../config.js";
import { ZONES } from "../render/map.js";
import { mulberry32, pick, range } from "./rng.js";

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

function buildRound(spec, index, rng) {
  const zone = pick(ZONES, rng);
  // Keep the anchor away from the zone edges so the whole group stays inside.
  const insetX = Math.min(70, zone.w * 0.22);
  const insetY = Math.min(70, zone.h * 0.22);
  const ax = zone.x + insetX + rng() * Math.max(1, zone.w - insetX * 2);
  const ay = zone.y + insetY + rng() * Math.max(1, zone.h - insetY * 2);

  const n = Math.max(1, spec.enemies);
  const targets = [];

  for (let i = 0; i < n; i += 1) {
    if (n === 1) {
      targets.push({ x: Math.round(ax), y: Math.round(ay) });
      break;
    }
    const angle = (i / n) * Math.PI * 2 + range(rng, -0.4, 0.4);
    const radius = n === 2 ? range(rng, 50, 70) : range(rng, 44, 92);
    targets.push({
      x: Math.round(clamp(ax + Math.cos(angle) * radius, zone.x + 28, zone.x + zone.w - 28)),
      y: Math.round(clamp(ay + Math.sin(angle) * radius, zone.y + 28, zone.y + zone.h - 28)),
    });
  }

  const cx = targets.reduce((s, t) => s + t.x, 0) / targets.length;
  const cy = targets.reduce((s, t) => s + t.y, 0) / targets.length;

  return {
    index,
    zone: zone.id,
    enemies: n,
    showMs: spec.showMs,
    aimMs: spec.aimMs,
    targets,
    centroid: { x: cx, y: cy },
  };
}

/**
 * @param {number} seed
 * @param {Array} specs defaults to CONFIG.ROUNDS
 */
export function buildSession(seed, specs = CONFIG.ROUNDS) {
  const rng = mulberry32(seed >>> 0);
  return specs.map((spec, i) => buildRound(spec, i, rng));
}

/** Attract-mode demo round: a little easier and always readable at a glance. */
export function buildDemoRound(seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  return buildRound({ enemies: 2, showMs: 600, aimMs: 2000 }, 0, rng);
}
