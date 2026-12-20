/** Booth preferences that must survive a reload (currently: sound). */
import { CONFIG } from "../config.js";

const KEY = CONFIG.STORAGE.settings;

const DEFAULTS = { muted: false };

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULTS, ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch (err) {
    return { ...DEFAULTS };
  }
}

export const Settings = {
  get muted() {
    return Boolean(read().muted);
  },
  setMuted(value) {
    const next = { ...read(), muted: Boolean(value) };
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch (err) {
      /* private mode: preference just won't persist */
    }
    return next.muted;
  },
  toggleMuted() {
    return Settings.setMuted(!Settings.muted);
  },
};
