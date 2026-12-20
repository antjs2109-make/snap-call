/**
 * Local leaderboard — localStorage, top 10, no network at any point.
 * Survives reloads and works in a booth with the Wi-Fi unplugged.
 */
import { CONFIG } from "../config.js";

const KEY = CONFIG.STORAGE.leaderboard;
const MAX = CONFIG.LEADERBOARD_SIZE;

function makeId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `e${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function sanitize(entry) {
  if (!entry || typeof entry !== "object") return null;
  const score = Number(entry.score);
  if (!Number.isFinite(score)) return null;
  const initials = String(entry.initials || "???")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 3)
    .padEnd(3, "?");
  return {
    id: String(entry.id || makeId()),
    initials,
    score: Math.max(0, Math.round(score)),
    rounds: Number.isFinite(Number(entry.rounds)) ? Number(entry.rounds) : 0,
    combo: Boolean(entry.combo),
    createdAt: Number.isFinite(Number(entry.createdAt)) ? Number(entry.createdAt) : Date.now(),
  };
}

/** Best score first; ties go to whoever got there earlier. */
export function compare(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  return a.createdAt - b.createdAt;
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitize).filter(Boolean).sort(compare).slice(0, MAX);
  } catch (err) {
    console.warn("[snap-call] leaderboard unreadable, starting fresh", err);
    return [];
  }
}

function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
    return true;
  } catch (err) {
    console.warn("[snap-call] leaderboard not persisted", err);
    return false;
  }
}

/** Best score currently on the machine, or null when the board is empty. */
export function bestScore() {
  const entries = load();
  return entries.length ? entries[0].score : null;
}

/**
 * Insert a run and report where it landed.
 * @returns {{entries:Array, rank:number, placed:boolean, record:boolean, entry:object}}
 *          rank is 0-based; -1 means it did not make the top 10.
 *          record means the run beat every earlier score on this machine.
 */
export function submit({ initials, score, rounds = 0, combo = false }) {
  const entry = sanitize({ id: makeId(), initials, score, rounds, combo, createdAt: Date.now() });
  const all = load();
  const prevBest = all.length ? all[0].score : null;
  all.push(entry);
  all.sort(compare);
  const entries = all.slice(0, MAX);
  save(entries);
  const rank = entries.findIndex((e) => e.id === entry.id);
  const record = entry.score > 0 && (prevBest === null || entry.score > prevBest);
  return { entries, rank, placed: rank >= 0, record, entry };
}

export function clear() {
  try {
    localStorage.removeItem(KEY);
  } catch (err) {
    console.warn("[snap-call] could not clear leaderboard", err);
  }
}

export function top(n = MAX) {
  return load().slice(0, n);
}
