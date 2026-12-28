/**
 * SNAP CALL — boot, screen state machine, input, booth hygiene.
 *
 * attract → (click) → 6 rounds: READY → WATCH → NOW → CALL → … → SUMMARY
 *         → INITIALS → BOARD → (click or 15s idle) → attract
 */
import { CONFIG, STATES, VERSION } from "./config.js";
import { buildSession, buildDemoRound } from "./game/session.js";
import { scoreRound, distance, finalizeSession, gradeFor, streakState } from "./game/scoring.js";
import { randomSeed } from "./game/rng.js";
import { Renderer } from "./render/renderer.js";
import { Sfx } from "./audio/sfx.js";
import * as Leaderboard from "./store/leaderboard.js";
import { Settings } from "./store/settings.js";
import { formatScore, renderLeaderboard, renderChips, renderSlots, buildKeypad } from "./ui/views.js";

const $ = (id) => document.getElementById(id);

const el = {
  stage: $("stage"),
  canvas: $("game"),
  hud: $("hud"),
  hudRound: $("hud-round"),
  pips: $("pips"),
  phase: $("phase"),
  bar: document.querySelector(".bar"),
  clockFill: $("clock-fill"),
  clockText: $("clock-text"),
  sessionTime: $("session-time"),
  hudScore: $("hud-score"),
  hudCombo: $("hud-combo"),
  attract: $("attract"),
  attractBoard: $("attract-board"),
  summary: $("summary"),
  sumScore: $("sum-score"),
  sumGrade: $("sum-grade"),
  sumRecord: $("sum-record"),
  sumChips: $("sum-chips"),
  sumNote: $("sum-note"),
  initials: $("initials"),
  initScore: $("init-score"),
  slots: Array.from(document.querySelectorAll("#slots .slot")),
  keypad: $("keypad"),
  initialsAuto: $("initials-auto"),
  board: $("board"),
  boardList: $("board-list"),
  boardSub: $("board-sub"),
  boardAuto: $("board-auto"),
  againBtn: $("again-btn"),
  initOk: $("init-ok"),
  initSkip: $("init-skip"),
  muteBtn: $("mute-btn"),
  muteIcon: $("mute-icon"),
  muteLabel: $("mute-label"),
  toast: $("toast"),
  srLive: $("sr-live"),
  boardMode: $("boardmode"),
  bmList: $("bm-list"),
};

const sfx = new Sfx({ muted: Settings.muted });

const game = {
  state: STATES.ATTRACT,
  now: 0,
  phaseStarted: 0,
  phaseEnds: Infinity,
  roundIndex: 0,
  round: null,
  session: null,
  result: null,
  totals: null,
  score: 0,
  displayScore: 0,
  initials: "",
  lastEntryId: null,
  pointer: { x: 800, y: 450, inside: false },
  lastInput: 0,
  demo: null,
  toastUntil: 0,
  earlyClicks: 0,
  lastTickSecond: -1,
  seedOverride: null,
  isRecord: false,
};

const renderer = new Renderer(el.canvas);

// --------------------------------------------------------------------- views
const SCREEN_BY_STATE = {
  [STATES.ATTRACT]: el.attract,
  [STATES.SUMMARY]: el.summary,
  [STATES.INITIALS]: el.initials,
  [STATES.BOARD]: el.board,
};

function stageClass(state) {
  return `state-${state === STATES.COUNT || state === STATES.SHOW || state === STATES.AIM || state === STATES.FEEDBACK ? "play" : state}`;
}

function paintPips() {
  el.pips.textContent = "";
  const results = game.session ? game.session.results : [];
  for (let i = 0; i < CONFIG.ROUNDS.length; i += 1) {
    const pip = document.createElement("i");
    const r = results[i];
    if (r) pip.classList.add(r.tier === "PERFECT" ? "perfect" : "done");
    else if (game.session && i === game.roundIndex && game.state !== STATES.ATTRACT) pip.classList.add("current");
    el.pips.appendChild(pip);
  }
}

function showToast(text, ms = 1800) {
  el.toast.textContent = text;
  el.toast.classList.remove("hidden");
  el.toast.classList.add("show");
  game.toastUntil = game.now + ms;
}

function updateMuteChip() {
  const off = sfx.muted;
  el.muteBtn.classList.toggle("off", off);
  el.muteIcon.textContent = off ? "✕" : "♪";
  el.muteLabel.textContent = off ? "SOUND OFF" : "SOUND ON";
  el.muteBtn.setAttribute("aria-pressed", String(!off));
}

function refreshAttractBoard() {
  renderLeaderboard(el.attractBoard, Leaderboard.load(), {
    emptyText: "NO SCORES YET — BE THE FIRST",
  });
}

// ------------------------------------------------------------------ lifecycle
const WAITING_STATES = [STATES.SUMMARY, STATES.INITIALS, STATES.BOARD];

function announce(text) {
  if (el.srLive && el.srLive.textContent !== text) el.srLive.textContent = text;
}

function announceState(next) {
  switch (next) {
    case STATES.ATTRACT: announce("Attract mode. Click or touch anywhere to play."); break;
    case STATES.COUNT: announce(`Round ${game.roundIndex + 1}. Get ready.`); break;
    case STATES.SHOW: announce("Watch the map."); break;
    case STATES.AIM: announce("Now. Click where they were."); break;
    case STATES.FEEDBACK:
      announce(game.result
        ? (game.result.timedOut ? "Missed. No call made." : `${game.result.label}. ${game.result.points} points.`)
        : "");
      break;
    case STATES.SUMMARY: announce(`Session complete. Score ${formatScore(game.totals ? game.totals.total : 0)}.`); break;
    case STATES.INITIALS: announce("Enter three initials."); break;
    case STATES.BOARD: announce("Local leaderboard. Press play again for a new session."); break;
    default: break;
  }
}

function setState(next, durationMs = 0) {
  game.state = next;
  game.phaseStarted = game.now;
  game.phaseEnds = durationMs ? game.now + durationMs : Infinity;

  // A screen that waits for a human gets its own full idle window, even when
  // the previous screen auto-advanced (e.g. summary → initials) without a click.
  if (WAITING_STATES.includes(next)) game.lastInput = game.now;

  el.stage.className = stageClass(next);
  for (const [state, node] of Object.entries(SCREEN_BY_STATE)) {
    if (!node) continue;
    node.classList.toggle("hidden", state !== next);
  }

  if (next === STATES.ATTRACT) startDemo();
  paintPips();
  announceState(next);
}

function startSession(seedOverride) {
  const seed = seedOverride ?? game.seedOverride ?? randomSeed();
  const rounds = buildSession(seed);
  game.session = { seed, rounds, results: new Array(rounds.length).fill(null), startedAt: game.now };
  game.score = 0;
  game.displayScore = 0;
  game.totals = null;
  game.lastEntryId = null;
  game.initials = "";
  game.earlyClicks = 0;
  game.lastTickSecond = -1;
  game.isRecord = false;
  el.hudScore.textContent = "0";
  el.hudCombo.textContent = "";
  el.hudCombo.classList.remove("active");
  el.sumRecord.textContent = "";
  el.sumRecord.classList.remove("is-record");
  beginRound(0);
  sfx.start();
}

function beginRound(index) {
  const round = game.session.rounds[index];
  game.roundIndex = index;
  game.round = round;
  game.result = null;
  setState(STATES.COUNT, CONFIG.COUNT_MS);
  sfx.countdown();
}

function beginShow() {
  const round = game.round;
  setState(STATES.SHOW, round.showMs);
  round.targets.forEach((_, i) => sfx.flash(i));
}

function beginAim() {
  game.aimStartedAt = game.now;
  setState(STATES.AIM, game.round.aimMs);
  sfx.vanish();
  sfx.go();
}

function commitRound(clickPoint) {
  const round = game.round;
  const dist = clickPoint ? distance(clickPoint, round.centroid) : Infinity;
  const reactionMs = clickPoint ? game.now - game.aimStartedAt : Infinity;
  const res = scoreRound({ distancePx: dist, reactionMs, aimMs: round.aimMs });
  res.click = clickPoint || null;
  res.centroid = round.centroid;
  res.zone = round.zone;
  res.roundIndex = round.index;

  game.session.results[round.index] = res;
  game.result = res;
  game.score = game.session.results.reduce((s, r) => s + (r ? r.points : 0), 0);

  setState(STATES.FEEDBACK, CONFIG.RESULT_MS);
  paintPips();
  sfx.hit(res.tier);
}

function nextRoundOrFinish() {
  // The match clock can expire while the last feedback is on screen; do not
  // start another round after time is up.
  const elapsed = (game.now - game.session.startedAt) / 1000;
  if (elapsed >= CONFIG.SESSION_SECONDS) {
    endSession();
    return;
  }
  const nextIndex = game.roundIndex + 1;
  if (nextIndex < game.session.rounds.length) beginRound(nextIndex);
  else endSession();
}

function endSession() {
  const results = game.session.results;
  const totals = finalizeSession(results, game.session.rounds.length);
  game.totals = totals;
  if (totals.combo) sfx.combo();

  const prevBest = Leaderboard.bestScore();
  game.isRecord = totals.total > 0 && (prevBest === null || totals.total > prevBest);
  el.sumRecord.textContent = game.isRecord
    ? "NEW LOCAL BEST"
    : prevBest !== null
      ? `LOCAL BEST ${formatScore(prevBest)}`
      : "";
  el.sumRecord.classList.toggle("is-record", game.isRecord);

  const played = results.filter(Boolean).length;
  el.sumScore.textContent = formatScore(totals.total);
  el.sumGrade.textContent = gradeFor(totals.total);
  renderChips(el.sumChips, results, game.session.rounds.length);

  let note = "";
  if (totals.combo) note = `BASE ${formatScore(totals.base)} × ${totals.multiplier} COMBO = ${formatScore(totals.total)}`;
  if (played < game.session.rounds.length) {
    note = `${note ? `${note} · ` : ""}CLOCK EXPIRED ${played}/${game.session.rounds.length} CALLS`;
  }
  el.sumNote.textContent = `${note ? `${note} · ` : ""}NEXT · INITIALS`;
  setState(STATES.SUMMARY, CONFIG.SUMMARY_MS);
}

function enterInitials() {
  game.initials = "";
  el.initScore.textContent = formatScore(game.totals ? game.totals.total : 0);
  renderSlots(el.slots, game.initials, 0);
  setState(STATES.INITIALS);
}

function typeInitial(key) {
  if (game.state !== STATES.INITIALS) return;
  if (key === "del") {
    game.initials = game.initials.slice(0, -1);
    sfx.key();
  } else if (key === "ok") {
    submitInitials();
    return;
  } else if (/^[a-z]$/.test(key) && game.initials.length < 3) {
    game.initials += key.toUpperCase();
    sfx.key();
  }
  renderSlots(el.slots, game.initials, game.initials.length);
}

function submitInitials({ skip = false } = {}) {
  if (game.state !== STATES.INITIALS) return;
  const totals = game.totals || { total: 0, combo: false };

  if (!skip) {
    if (game.initials.length < 3) {
      showToast("3 LETTERS TO ENTER");
      return;
    }
    const { entries, rank, placed, record, entry } = Leaderboard.submit({
      initials: game.initials,
      score: totals.total,
      rounds: game.session ? game.session.rounds.length : 0,
      combo: Boolean(totals.combo),
    });
    game.lastEntryId = entry ? entry.id : null;
    el.boardSub.textContent = placed
      ? `NEW ENTRY · #${rank + 1} ON THE BOARD${record ? " · NEW LOCAL BEST" : ""}`
      : `SCORE ${formatScore(totals.total)} · NOT IN THE TOP ${CONFIG.LEADERBOARD_SIZE} THIS TIME`;
    renderLeaderboard(el.boardList, entries, { highlightId: game.lastEntryId });
    if (placed) sfx.submit();
    refreshAttractBoard();
  } else {
    game.lastEntryId = null;
    el.boardSub.textContent = "SCORE NOT SAVED — PRESS PLAY AGAIN";
    renderLeaderboard(el.boardList, Leaderboard.load());
  }

  setState(STATES.BOARD);
}

function resetToAttract({ silent = false } = {}) {
  const wasPlaying = game.state !== STATES.ATTRACT;
  game.session = null;
  game.round = null;
  game.result = null;
  game.totals = null;
  game.score = 0;
  game.displayScore = 0;
  game.roundIndex = 0;
  game.initials = "";
  game.earlyClicks = 0;
  game.lastTickSecond = -1;
  game.isRecord = false;
  el.hudScore.textContent = "0";
  el.hudCombo.textContent = "";
  el.hudCombo.classList.remove("active");
  refreshAttractBoard();
  setState(STATES.ATTRACT);
  if (!silent && wasPlaying) sfx.reset();
}

// ---------------------------------------------------------------------- demo
const DEMO_CYCLE = 4200;
const DEMO_BOUNDS = { show: 650, fade: 1100, recall: 1800, call: 2750 };

function startDemo() {
  const seed = randomSeed();
  const round = buildDemoRound(seed);
  game.demo = {
    seed,
    startedAt: game.now,
    targets: round.targets,
    centroid: round.centroid,
    phase: "show",
    cursor: null,
    label: null,
  };
}

function updateDemo(now) {
  const d = game.demo;
  if (!d) return;
  let p = now - d.startedAt;
  if (p >= DEMO_CYCLE) {
    d.startedAt = now;
    p = 0;
    d.seed = (Math.imul(d.seed, 1664525) + 1013904223) >>> 0;
    const round = buildDemoRound(d.seed);
    d.targets = round.targets;
    d.centroid = round.centroid;
  }
  const from = { x: d.centroid.x + 300, y: d.centroid.y + 160 };
  if (p < DEMO_BOUNDS.show) {
    d.phase = "show";
    d.cursor = null;
    d.label = null;
  } else if (p < DEMO_BOUNDS.fade) {
    d.phase = "fade";
    d.cursor = null;
    d.label = null;
  } else if (p < DEMO_BOUNDS.recall) {
    d.phase = "recall";
    const t = (p - DEMO_BOUNDS.fade) / (DEMO_BOUNDS.recall - DEMO_BOUNDS.fade);
    const e = 1 - (1 - t) * (1 - t);
    d.cursor = {
      x: from.x + (d.centroid.x - from.x) * e,
      y: from.y + (d.centroid.y - from.y) * e,
    };
    d.label = null;
  } else if (p < DEMO_BOUNDS.call) {
    d.phase = "call";
    d.cursor = { x: d.centroid.x, y: d.centroid.y };
    d.label = "+760 GREAT";
  } else {
    d.phase = "idle";
    d.cursor = null;
    d.label = null;
  }
}

// --------------------------------------------------------------------- input
function markInput() {
  game.lastInput = game.now;
}

function pointerPosition(ev) {
  return renderer.toVirtual(ev.clientX, ev.clientY);
}

function onPointerMove(ev) {
  const p = pointerPosition(ev);
  game.pointer = { x: p.x, y: p.y, inside: true };
}

function onPointerDown(ev) {
  sfx.unlock();
  markInput();
  const p = pointerPosition(ev);
  game.pointer = { x: p.x, y: p.y, inside: true };

  // Buttons own their clicks.
  if (ev.target instanceof Element && ev.target.closest("[data-ui]")) return;

  switch (game.state) {
    case STATES.ATTRACT:
      startSession();
      break;
    case STATES.COUNT:
    case STATES.SHOW:
      // Too early: the whole point is to call it after it vanishes. The click
      // is never consumed as a shot; the player gets a short nudge instead.
      game.earlyClicks += 1;
      showToast("TOO EARLY — WAIT UNTIL THEY VANISH", CONFIG.EARLY_CLICK_MS);
      break;
    case STATES.AIM:
      commitRound(p);
      break;
    case STATES.SUMMARY:
      enterInitials();
      break;
    case STATES.INITIALS:
      break;
    case STATES.BOARD:
      resetToAttract();
      break;
    default:
      break;
  }
}

function onKeyDown(ev) {
  sfx.unlock();
  markInput();
  const key = ev.key;
  const lower = typeof key === "string" ? key.toLowerCase() : "";

  // "M" is a mute shortcut everywhere except while typing initials, where it
  // has to enter the letter M.
  if (lower === "m" && game.state !== STATES.INITIALS && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
    toggleMute();
    return;
  }

  switch (game.state) {
    case STATES.ATTRACT:
      if (key === " " || key === "Enter") {
        ev.preventDefault();
        startSession();
      }
      break;
    case STATES.COUNT:
    case STATES.SHOW:
      if (key === " " || key === "Enter") {
        ev.preventDefault();
        game.earlyClicks += 1;
        showToast("TOO EARLY — WAIT UNTIL THEY VANISH", CONFIG.EARLY_CLICK_MS);
      }
      break;
    case STATES.AIM:
      if (key === " " || key === "Enter") {
        ev.preventDefault();
        commitRound(game.pointer);
      }
      break;
    case STATES.INITIALS:
      if (lower === "enter") {
        ev.preventDefault();
        submitInitials();
      } else if (lower === "backspace") {
        ev.preventDefault();
        typeInitial("del");
      } else if (/^[a-z]$/.test(lower)) {
        ev.preventDefault();
        typeInitial(lower);
      }
      break;
    case STATES.SUMMARY:
      if (key === " " || key === "Enter") enterInitials();
      break;
    case STATES.BOARD:
      if (key === " " || key === "Enter") resetToAttract();
      break;
    default:
      break;
  }
}

function toggleMute() {
  const muted = sfx.setMuted(!sfx.muted);
  Settings.setMuted(muted);
  updateMuteChip();
  showToast(muted ? "SOUND OFF" : "SOUND ON", 1200);
}

// ---------------------------------------------------------------------- loop
function update(now) {
  if (game.toastUntil && now > game.toastUntil) {
    game.toastUntil = 0;
    el.toast.classList.remove("show");
    el.toast.classList.add("hidden");
  }

  if (game.state === STATES.ATTRACT) {
    updateDemo(now);
  }

  // ---- phase transitions
  switch (game.state) {
    case STATES.COUNT:
      if (now >= game.phaseEnds) beginShow();
      break;
    case STATES.SHOW:
      if (now >= game.phaseEnds) beginAim();
      break;
    case STATES.AIM:
      if (now >= game.phaseEnds) commitRound(null);
      break;
    case STATES.FEEDBACK:
      if (now >= game.phaseEnds) nextRoundOrFinish();
      break;
    case STATES.SUMMARY:
      if (now >= game.phaseEnds) enterInitials();
      break;
    default:
      break;
  }

  // ---- match clock / booth idle reset
  const inPlay = [STATES.COUNT, STATES.SHOW, STATES.AIM].includes(game.state);
  if (inPlay && game.session) {
    const elapsed = (now - game.session.startedAt) / 1000;
    if (elapsed >= CONFIG.SESSION_SECONDS) {
      endSession();
    }
  }

  if (game.state !== STATES.ATTRACT && game.lastInput && now - game.lastInput > CONFIG.IDLE_RESET_MS) {
    resetToAttract({ silent: true });
    showToast("AUTO RESET · READY FOR THE NEXT PLAYER", 1600);
  }

  updateHud(now);
}

function updateHud(now) {
  // score roll
  if (Math.abs(game.displayScore - game.score) > 0.5) {
    game.displayScore += (game.score - game.displayScore) * 0.18;
  } else {
    game.displayScore = game.score;
  }
  const scoreText = formatScore(Math.round(game.displayScore));
  if (el.hudScore.textContent !== scoreText) el.hudScore.textContent = scoreText;

  const inPlay = [STATES.COUNT, STATES.SHOW, STATES.AIM, STATES.FEEDBACK].includes(game.state);

  if (inPlay && game.session) {
    const total = CONFIG.ROUNDS.length;
    el.hudRound.textContent = String(Math.min(total, game.roundIndex + 1));

    const streak = streakState(game.session.results);
    const comboText = streak.combo
      ? `COMBO ×${CONFIG.SCORING.COMBO_MULTIPLIER} ACTIVE`
      : streak.streak > 0
        ? `STREAK ${streak.streak}/${CONFIG.SCORING.COMBO_STREAK}`
        : "";
    if (el.hudCombo.textContent !== comboText) el.hudCombo.textContent = comboText;
    el.hudCombo.classList.toggle("active", streak.combo);

    const remain = Math.max(0, CONFIG.SESSION_SECONDS - (now - game.session.startedAt) / 1000);
    if (remain > 0 && remain <= CONFIG.CLOCK_TICK_AT_S && [STATES.COUNT, STATES.SHOW, STATES.AIM].includes(game.state)) {
      const sec = Math.ceil(remain);
      if (sec !== game.lastTickSecond) {
        game.lastTickSecond = sec;
        sfx.tick();
      }
    }
    const frac = Math.max(0, Math.min(1, remain / CONFIG.SESSION_SECONDS));
    el.clockFill.style.transform = `scaleX(${frac})`;
    el.bar.classList.toggle("low", remain <= 8);
    el.clockText.textContent = remain.toFixed(1);

    let phaseText = "";
    let sub = "MATCH CLOCK";
    el.phase.classList.remove("warn", "hot");
    if (game.state === STATES.COUNT) {
      phaseText = "READY";
    } else if (game.state === STATES.SHOW) {
      phaseText = "WATCH";
      sub = "MEMORISE THE SPOTS";
      el.phase.classList.add("warn");
    } else if (game.state === STATES.AIM) {
      phaseText = "NOW — CLICK";
      const left = Math.max(0, game.phaseEnds - now) / 1000;
      sub = `CALL WINDOW ${left.toFixed(1)}`;
      if (left < 0.8) el.phase.classList.add("hot");
    } else if (game.state === STATES.FEEDBACK && game.result) {
      phaseText = game.result.timedOut ? "MISSED" : game.result.label;
      sub = game.result.timedOut ? "NO CALL MADE" : `${game.result.distancePx}px OFF · +${game.result.points} PTS`;
      if (game.result.tier !== "PERFECT") el.phase.classList.add("warn");
    }
    if (el.phase.textContent !== phaseText) el.phase.textContent = phaseText;
    if (el.sessionTime.textContent !== sub) el.sessionTime.textContent = sub;
  }

  // idle countdown on the screens that wait for a human
  const waiting = [STATES.SUMMARY, STATES.INITIALS, STATES.BOARD].includes(game.state);
  if (waiting) {
    const left = Math.max(0, Math.ceil((CONFIG.IDLE_RESET_MS - (now - (game.lastInput || now))) / 1000));
    const text = `AUTO RESET IN ${left}s`;
    if (game.state === STATES.BOARD) {
      if (el.boardAuto.textContent !== text) el.boardAuto.textContent = text;
    } else if (game.state === STATES.INITIALS) {
      if (el.initialsAuto.textContent !== text) el.initialsAuto.textContent = text;
    }
  }
}

function frame(ts) {
  game.now = ts;
  update(ts);
  renderer.render(game);
  requestAnimationFrame(frame);
}

// ----------------------------------------------------------- second display
function bootBoardMode() {
  document.body.classList.add("board-mode");
  if (el.stage) el.stage.style.display = "none";
  el.boardMode.hidden = false;
  document.body.style.overflow = "hidden";

  let last = "";
  const draw = () => {
    const entries = Leaderboard.load();
    const sig = JSON.stringify(entries.map((e) => [e.id, e.score]));
    if (sig === last) return; // don't restart the flash animation every tick
    last = sig;

    el.bmList.textContent = "";
    if (entries.length === 0) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "WAITING FOR THE FIRST ENTRY";
      el.bmList.appendChild(li);
      return;
    }
    // flash only a genuinely fresh run (submitted in the last 15 s), never the
    // bottom row just because the list is short
    const newest = entries.reduce((a, b) => (b.createdAt > a.createdAt ? b : a), entries[0]);
    const fresh = Date.now() - newest.createdAt < 15000;

    entries.forEach((entry, i) => {
      const li = document.createElement("li");
      if (i === 0) li.classList.add("r1");
      if (fresh && entry.id === newest.id) li.classList.add("is-new");
      const rank = document.createElement("span");
      rank.className = "rank";
      rank.textContent = String(i + 1).padStart(2, "0");
      const init = document.createElement("span");
      init.className = "init";
      init.textContent = entry.initials;
      const pts = document.createElement("span");
      pts.className = "pts";
      pts.textContent = formatScore(entry.score);
      li.append(rank, init, pts);
      el.bmList.appendChild(li);
    });
  };

  draw();
  setInterval(draw, 2000);
  window.addEventListener("storage", draw);
}

// ---------------------------------------------------------------------- boot
function init() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "board") {
    document.title = "SNAP CALL — Local Leaderboard";
    bootBoardMode();
    return;
  }

  // ?seed=12345 replays the exact same six rounds (deterministic demo + tests).
  const seedParam = Number(params.get("seed"));
  game.seedOverride = Number.isFinite(seedParam) && seedParam > 0 ? (seedParam >>> 0) : null;

  updateMuteChip();
  buildKeypad(el.keypad, typeInitial);
  refreshAttractBoard();

  el.stage.addEventListener("pointermove", onPointerMove);
  el.stage.addEventListener("pointerdown", onPointerDown);
  el.stage.addEventListener("pointerleave", () => {
    game.pointer.inside = false;
  });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", () => renderer.resize());
  window.addEventListener("orientationchange", () => setTimeout(() => renderer.resize(), 120));
  if (typeof ResizeObserver !== "undefined") {
    // Covers CSS-driven size changes (container queries, phone rotation) that
    // do not fire a window resize event.
    new ResizeObserver(() => renderer.resize()).observe(el.canvas);
  }

  el.muteBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    toggleMute();
  });
  el.initOk.addEventListener("click", (ev) => {
    ev.stopPropagation();
    submitInitials();
  });
  el.initSkip.addEventListener("click", (ev) => {
    ev.stopPropagation();
    submitInitials({ skip: true });
  });
  el.againBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    startSession();
  });

  game.lastInput = performance.now();
  game.now = performance.now();
  setState(STATES.ATTRACT);
  requestAnimationFrame(frame);

  // debug/automation handle (used by the Playwright boot test)
  window.__SNAP__ = {
    version: VERSION,
    states: STATES,
    config: CONFIG,
    snapshot: () => ({
      version: VERSION,
      state: game.state,
      roundIndex: game.roundIndex,
      score: game.score,
      totals: game.totals,
      initials: game.initials,
      result: game.result,
      seed: game.session ? game.session.seed : null,
      seedOverride: game.seedOverride,
      earlyClicks: game.earlyClicks,
      isRecord: game.isRecord,
      round: game.round
        ? {
            index: game.round.index,
            zone: game.round.zone,
            enemies: game.round.enemies,
            showMs: game.round.showMs,
            aimMs: game.round.aimMs,
            targets: game.round.targets,
            centroid: game.round.centroid,
          }
        : null,
      phaseLeftMs: game.phaseEnds === Infinity ? null : Math.max(0, game.phaseEnds - game.now),
      idleLeftMs: Math.max(0, CONFIG.IDLE_RESET_MS - (game.now - (game.lastInput || game.now))),
      leaderboard: Leaderboard.load(),
      muted: sfx.muted,
      stateEl: el.stage.className,
    }),
    toScreen: (x, y) => renderer.toScreen(x, y),
    reset: () => resetToAttract({ silent: true }),
  };
}

init();
