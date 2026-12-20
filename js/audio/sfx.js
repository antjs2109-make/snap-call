/**
 * All sound is synthesised with the Web Audio API — zero audio files, so the
 * game is 100% offline and the whole thing ships in a few dozen KB.
 * The AudioContext is only created after the first user gesture (browser rule)
 * and every call is a no-op when muted or unsupported.
 */
export class Sfx {
  constructor({ muted = false } = {}) {
    this.ctx = null;
    this.master = null;
    this.muted = muted;
    this.supported = typeof window !== "undefined" && !!(window.AudioContext || window.webkitAudioContext);
  }

  /** Call from a pointerdown/keydown handler. */
  unlock() {
    if (!this.supported) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(value) {
    this.muted = Boolean(value);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.5, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  get ready() {
    return Boolean(this.ctx) && !this.muted && this.supported;
  }

  tone({ freq, dur = 0.12, type = "sine", gain = 0.18, slideTo = null, delay = 0, attack = 0.008 }) {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise({ dur = 0.2, gain = 0.12, freq = 900, delay = 0 } = {}) {
    if (!this.ready) return;
    const t0 = this.ctx.currentTime + delay;
    const frames = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    const env = this.ctx.createGain();
    env.gain.value = gain;
    src.connect(filter).connect(env).connect(this.master);
    src.start(t0);
  }

  // ---------- game cues ----------
  start() {
    this.tone({ freq: 320, dur: 0.1, type: "triangle", gain: 0.14 });
    this.tone({ freq: 480, dur: 0.12, type: "triangle", gain: 0.14, delay: 0.09 });
    this.tone({ freq: 720, dur: 0.18, type: "triangle", gain: 0.12, delay: 0.18 });
  }

  countdown() {
    this.tone({ freq: 240, dur: 0.07, type: "square", gain: 0.06 });
  }

  /** Enemy silhouettes appearing — one blip per enemy, slightly staggered. */
  flash(index = 0) {
    this.tone({ freq: 1180 + index * 90, dur: 0.07, type: "triangle", gain: 0.11, delay: index * 0.028 });
  }

  vanish() {
    this.noise({ dur: 0.16, gain: 0.05, freq: 2200 });
  }

  /** "Now!" — the moment the player may click. */
  go() {
    this.tone({ freq: 900, dur: 0.06, type: "sine", gain: 0.09 });
  }

  hit(tier) {
    switch (tier) {
      case "PERFECT":
        this.tone({ freq: 880, dur: 0.1, type: "triangle", gain: 0.17 });
        this.tone({ freq: 1320, dur: 0.16, type: "triangle", gain: 0.14, delay: 0.06 });
        this.tone({ freq: 1760, dur: 0.2, type: "sine", gain: 0.1, delay: 0.12 });
        break;
      case "GREAT":
        this.tone({ freq: 760, dur: 0.11, type: "triangle", gain: 0.15 });
        this.tone({ freq: 1140, dur: 0.16, type: "triangle", gain: 0.11, delay: 0.07 });
        break;
      case "GOOD":
        this.tone({ freq: 560, dur: 0.14, type: "sine", gain: 0.14 });
        break;
      case "OFF":
        this.tone({ freq: 200, dur: 0.2, type: "square", gain: 0.1, slideTo: 140 });
        break;
      default:
        this.tone({ freq: 150, dur: 0.26, type: "sawtooth", gain: 0.09, slideTo: 90 });
        this.noise({ dur: 0.2, gain: 0.05, freq: 500 });
    }
  }

  combo() {
    [660, 880, 1100, 1320].forEach((f, i) =>
      this.tone({ freq: f, dur: 0.12, type: "triangle", gain: 0.11, delay: i * 0.055 }),
    );
  }

  key() {
    this.tone({ freq: 1400, dur: 0.04, type: "square", gain: 0.05 });
  }

  submit() {
    this.tone({ freq: 520, dur: 0.1, type: "triangle", gain: 0.13 });
    this.tone({ freq: 780, dur: 0.12, type: "triangle", gain: 0.13, delay: 0.08 });
    this.tone({ freq: 1040, dur: 0.24, type: "sine", gain: 0.12, delay: 0.16 });
  }

  reset() {
    this.tone({ freq: 620, dur: 0.3, type: "sine", gain: 0.07, slideTo: 180 });
  }

  tick() {
    this.tone({ freq: 1600, dur: 0.03, type: "square", gain: 0.035 });
  }
}
