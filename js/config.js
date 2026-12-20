/**
 * SNAP CALL — tuned constants.
 * Every number a designer would want to twist lives here.
 */

export const VERSION = "1.1.0";

export const CONFIG = {
  /** Virtual design space. All layout, geometry and click distances use these units,
   *  so scoring is identical on a 13" laptop and a 55" booth display. */
  VIEW: { w: 1600, h: 900 },

  /** One booth session. Category 3 asks for "under 3 minutes"; we ship 30 seconds. */
  SESSION_SECONDS: 30,

  /** Difficulty curve inside a single session (design doc §3-2). */
  ROUNDS: [
    { enemies: 1, showMs: 800, aimMs: 2500 },
    { enemies: 2, showMs: 700, aimMs: 2500 },
    { enemies: 2, showMs: 600, aimMs: 2200 },
    { enemies: 3, showMs: 600, aimMs: 2200 },
    { enemies: 3, showMs: 500, aimMs: 2000 },
    { enemies: 4, showMs: 500, aimMs: 2000 },
  ],

  COUNT_MS: 900,    // "ROUND n — READY" beat before the flash
  RESULT_MS: 1000,  // per-round feedback (target ghost + distance line)
  SUMMARY_MS: 3000, // score screen before the initials pad
  BOARD_HOLD_MS: 0, // 0 = board waits for input or the idle reset

  /** Booth hygiene: no input for this long on any screen → clean reset to attract. */
  IDLE_RESET_MS: 15000,

  /** Over-eager click during READY/WATCH: toast for this long (the click is never consumed). */
  EARLY_CLICK_MS: 900,

  /** Audible final-seconds tick when the match clock drops to this many seconds. */
  CLOCK_TICK_AT_S: 3,

  SCORING: {
    /** Continuous accuracy, not pass/fail: distance (virtual px) → points. */
    TIERS: [
      { max: 40, name: "PERFECT", label: "PERFECT", points: 1000 },
      { max: 80, name: "GREAT", label: "GREAT", points: 700 },
      { max: 140, name: "GOOD", label: "GOOD", points: 400 },
    ],
    MISS_POINTS: 100,      // on the map but nowhere near
    TIMEOUT_POINTS: 0,     // never clicked
    /** Reaction bonus: (aim window − reaction) × 0.08, capped. */
    TIME_BONUS_PER_MS: 0.08,
    TIME_BONUS_MAX: 200,
    /** 3 rounds in a row at GREAT or better multiplies the session total. */
    COMBO_STREAK: 3,
    COMBO_MIN_POINTS: 700,
    COMBO_MULTIPLIER: 1.2,
  },

  /** Grades shown on the score screen. */
  GRADES: [
    { min: 7000, label: "SNAP MASTER" },
    { min: 5500, label: "CLUTCH CALL" },
    { min: 4000, label: "SHARP CALL" },
    { min: 2500, label: "STEADY HAND" },
    { min: 0, label: "WARMING UP" },
  ],

  LEADERBOARD_SIZE: 10,
  STORAGE: {
    leaderboard: "snapcall.leaderboard.v1",
    settings: "snapcall.settings.v1",
  },
};

export const STATES = {
  ATTRACT: "attract",
  COUNT: "count",
  SHOW: "show",
  AIM: "aim",
  FEEDBACK: "feedback",
  SUMMARY: "summary",
  INITIALS: "initials",
  BOARD: "board",
};
