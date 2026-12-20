/**
 * Canvas renderer. Everything is drawn in the 1600×900 virtual space and the
 * context is scaled once per frame, so the game looks identical on a laptop and
 * on a booth display, and click distances stay comparable across devices.
 */
import { CONFIG, STATES } from "../config.js";
import { VIEW, PLAYFIELD, ZONES, ZONE_CENTERS, LANES } from "./map.js";

const TEAL = "43,227,198";
const ORANGE = "255,122,26";
const GOLD = "255,209,102";
const RED = "255,59,92";
const MONO = '"Booth Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (t) => 1 - (1 - t) * (1 - t);

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function trianglePath(ctx, x, y, size) {
  const h = size * 1.12;
  ctx.beginPath();
  ctx.moveTo(x, y - h * 0.58);
  ctx.lineTo(x + size * 0.64, y + h * 0.42);
  ctx.lineTo(x - size * 0.64, y + h * 0.42);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.dpr = 1;
    this.scale = 1;
    this.offX = 0;
    this.offY = 0;
    this.cssW = 1;
    this.cssH = 1;
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.dpr = dpr;
    this.cssW = rect.width || 1;
    this.cssH = rect.height || 1;
    this.scale = Math.min(this.cssW / VIEW.w, this.cssH / VIEW.h);
    this.offX = (this.cssW - VIEW.w * this.scale) / 2;
    this.offY = (this.cssH - VIEW.h * this.scale) / 2;
  }

  toVirtual(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.offX) / this.scale,
      y: (clientY - rect.top - this.offY) / this.scale,
    };
  }

  toScreen(vx, vy) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.left + this.offX + vx * this.scale,
      y: rect.top + this.offY + vy * this.scale,
    };
  }

  // ------------------------------------------------------------------ frame
  render(game) {
    const { ctx } = this;
    const now = game.now;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(
      this.dpr * this.scale, 0, 0, this.dpr * this.scale,
      this.dpr * this.offX, this.dpr * this.offY,
    );

    this.drawBackground(now);
    this.drawMap(now);

    const st = game.state;
    if (st === STATES.ATTRACT) {
      this.drawDemo(game.demo, now);
    } else {
      this.drawEnemies(game, now);
      this.drawAim(game, now);
      this.drawFeedback(game, now);
    }

    this.drawReticle(game);
  }

  drawBackground(now) {
    const { ctx } = this;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
    g.addColorStop(0, "#0a1a23");
    g.addColorStop(0.55, "#071119");
    g.addColorStop(1, "#04090d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);

    // ambient light pools
    const glowA = ctx.createRadialGradient(300, 240, 0, 300, 240, 620);
    glowA.addColorStop(0, `rgba(${TEAL},0.10)`);
    glowA.addColorStop(1, `rgba(${TEAL},0)`);
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);

    const glowB = ctx.createRadialGradient(1260, 620, 0, 1260, 620, 560);
    glowB.addColorStop(0, `rgba(${ORANGE},0.07)`);
    glowB.addColorStop(1, `rgba(${ORANGE},0)`);
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);

    // grid
    ctx.save();
    ctx.strokeStyle = `rgba(${TEAL},0.055)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 80) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, VIEW.h);
    }
    for (let y = 0; y <= VIEW.h; y += 80) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(VIEW.w, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();

    // slow radar sweep, very faint
    const sweep = (now / 9000) % 1;
    const sx = PLAYFIELD.x + sweep * PLAYFIELD.w;
    const sg = ctx.createLinearGradient(sx - 120, 0, sx + 40, 0);
    sg.addColorStop(0, `rgba(${TEAL},0)`);
    sg.addColorStop(1, `rgba(${TEAL},0.05)`);
    ctx.fillStyle = sg;
    ctx.fillRect(sx - 120, PLAYFIELD.y, 160, PLAYFIELD.h);
  }

  drawMap(now) {
    const { ctx } = this;

    // playfield frame
    ctx.save();
    rr(ctx, PLAYFIELD.x, PLAYFIELD.y, PLAYFIELD.w, PLAYFIELD.h, 10);
    ctx.strokeStyle = `rgba(${TEAL},0.22)`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // corner brackets
    const L = 34;
    ctx.strokeStyle = `rgba(${TEAL},0.75)`;
    ctx.lineWidth = 4;
    const corners = [
      [PLAYFIELD.x, PLAYFIELD.y, 1, 1],
      [PLAYFIELD.x + PLAYFIELD.w, PLAYFIELD.y, -1, 1],
      [PLAYFIELD.x, PLAYFIELD.y + PLAYFIELD.h, 1, -1],
      [PLAYFIELD.x + PLAYFIELD.w, PLAYFIELD.y + PLAYFIELD.h, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * L, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * L);
      ctx.stroke();
    }

    // lanes
    ctx.setLineDash([7, 12]);
    ctx.strokeStyle = `rgba(${TEAL},0.12)`;
    ctx.lineWidth = 2;
    for (const [a, b] of LANES) {
      const za = ZONE_CENTERS.find((z) => z.id === a);
      const zb = ZONE_CENTERS.find((z) => z.id === b);
      if (!za || !zb) continue;
      ctx.beginPath();
      ctx.moveTo(za.x, za.y);
      ctx.lineTo(zb.x, zb.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // zones
    for (const z of ZONES) {
      rr(ctx, z.x, z.y, z.w, z.h, 8);
      ctx.fillStyle = `rgba(${TEAL},0.030)`;
      ctx.fill();
      if (z.mid) ctx.setLineDash([9, 9]);
      ctx.strokeStyle = `rgba(${TEAL},0.20)`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);

      // label
      ctx.font = `800 46px ${MONO}`;
      ctx.fillStyle = `rgba(${TEAL},0.14)`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(z.id, z.x + 18, z.y + 14);

      // small tick marks
      ctx.strokeStyle = `rgba(${TEAL},0.28)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(z.x + 18, z.y + z.h - 20);
      ctx.lineTo(z.x + 52, z.y + z.h - 20);
      ctx.stroke();
    }

    // compass ticks along the top edge
    ctx.strokeStyle = `rgba(${TEAL},0.16)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = PLAYFIELD.x + 40; x < PLAYFIELD.x + PLAYFIELD.w; x += 46) {
      const big = (x - PLAYFIELD.x) % 230 < 46;
      ctx.moveTo(x, PLAYFIELD.y - 8);
      ctx.lineTo(x, PLAYFIELD.y - (big ? 22 : 14));
    }
    ctx.stroke();
  }

  // ---------------------------------------------------------------- enemies
  drawEnemies(game, now) {
    const { ctx } = this;
    if (game.state !== STATES.SHOW) return;
    const round = game.round;
    if (!round) return;

    const elapsed = now - game.phaseStarted;
    const t = clamp01(elapsed / 140);
    const pop = 0.72 + 0.28 * easeOut(t);
    const pulse = 0.92 + 0.08 * Math.sin(now / 90);

    for (let i = 0; i < round.targets.length; i += 1) {
      const p = round.targets[i];
      const size = 34 * pop;
      const bob = Math.sin(now / 130 + i) * 2.5;

      ctx.save();
      ctx.globalAlpha = 0.28;
      trianglePath(ctx, p.x, p.y + 14 + bob, size * 1.5);
      ctx.fillStyle = `rgba(${ORANGE},0.5)`;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.shadowColor = `rgba(${ORANGE},0.85)`;
      ctx.shadowBlur = 30 * pulse;
      trianglePath(ctx, p.x, p.y + bob, size);
      const tg = ctx.createLinearGradient(p.x, p.y - size, p.x, p.y + size);
      tg.addColorStop(0, "#ffb067");
      tg.addColorStop(1, "#ff6a00");
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,240,230,0.9)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // inner chevron
      ctx.beginPath();
      ctx.moveTo(p.x - size * 0.22, p.y + size * 0.1);
      ctx.lineTo(p.x, p.y + size * 0.36);
      ctx.lineTo(p.x + size * 0.22, p.y + size * 0.1);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // exposure countdown halo around the group (clipped to the field)
    const remain = 1 - clamp01(elapsed / Math.max(1, round.showMs));
    ctx.save();
    rr(ctx, PLAYFIELD.x, PLAYFIELD.y, PLAYFIELD.w, PLAYFIELD.h, 10);
    ctx.clip();
    ctx.strokeStyle = `rgba(${ORANGE},${0.22 + 0.2 * remain})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(round.centroid.x, round.centroid.y, 88 + round.targets.length * 18 + (1 - remain) * 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // -------------------------------------------------------------------- aim
  drawAim(game, now) {
    const { ctx } = this;
    if (game.state !== STATES.AIM) return;
    const round = game.round;
    if (!round) return;

    const elapsed = now - game.phaseStarted;
    const p = clamp01(elapsed / Math.max(1, round.aimMs));
    const remain = 1 - p;

    // shrinking window ring in the middle of the field
    ctx.save();
    ctx.strokeStyle = `rgba(${TEAL},${0.07 + 0.10 * remain})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(VIEW.w / 2, PLAYFIELD.y + PLAYFIELD.h / 2, 40 + remain * 170, 0, Math.PI * 2);
    ctx.stroke();

    // horizon scan line
    const y = PLAYFIELD.y + PLAYFIELD.h * (0.5 + 0.5 * Math.sin(now / 520));
    const lg = ctx.createLinearGradient(PLAYFIELD.x, y, PLAYFIELD.x + PLAYFIELD.w, y);
    lg.addColorStop(0, `rgba(${TEAL},0)`);
    lg.addColorStop(0.5, `rgba(${TEAL},0.10)`);
    lg.addColorStop(1, `rgba(${TEAL},0)`);
    ctx.fillStyle = lg;
    ctx.fillRect(PLAYFIELD.x, y - 1, PLAYFIELD.w, 2);
    ctx.restore();
  }

  // --------------------------------------------------------------- feedback
  drawFeedback(game, now) {
    const { ctx } = this;
    if (game.state !== STATES.FEEDBACK || !game.result) return;
    const res = game.result;
    const round = game.round;
    const t = clamp01((now - game.phaseStarted) / 260);
    const k = easeOut(t);

    // ghost of where the enemies actually were
    if (round) {
      for (const p of round.targets) {
        ctx.save();
        ctx.globalAlpha = 0.55 * k;
        trianglePath(ctx, p.x, p.y, 30);
        ctx.strokeStyle = `rgba(${TEAL},0.9)`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = `rgba(${TEAL},0.10)`;
        ctx.fill();
        ctx.restore();
      }
    }

    // tolerance rings
    const c = round ? round.centroid : res.centroid;
    if (c) {
      const rings = [
        [140, 0.07],
        [80, 0.10],
        [40, 0.14],
      ];
      ctx.save();
      for (const [r, a] of rings) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, r * k, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${GOLD},${a})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    const color = res.timedOut ? RED : res.tier === "PERFECT" ? GOLD : res.tier === "GREAT" ? TEAL : res.tier === "GOOD" ? TEAL : RED;

      // target centroid cross
    if (c) {
      ctx.save();
      ctx.strokeStyle = `rgba(${ORANGE},0.95)`;
      ctx.lineWidth = 3;
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(c.x - s, c.y);
      ctx.lineTo(c.x + s, c.y);
      ctx.moveTo(c.x, c.y - s);
      ctx.lineTo(c.x, c.y + s);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c.x, c.y, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (res.click && c) {
      // distance line
      ctx.save();
      ctx.setLineDash([6, 8]);
      ctx.strokeStyle = `rgba(${color},0.75)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(res.click.x, res.click.y);
      ctx.lineTo(c.x, c.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // click marker
      const pr = 10 + 26 * (1 - k);
      ctx.beginPath();
      ctx.arc(res.click.x, res.click.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color},0.9)`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(res.click.x, res.click.y, pr, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${color},${0.5 * (1 - k) + 0.15})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // crosshair ticks around the click
      ctx.strokeStyle = `rgba(${color},0.85)`;
      ctx.lineWidth = 2;
      for (let a = 0; a < 4; a += 1) {
        const ang = (a * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(res.click.x + Math.cos(ang) * 14, res.click.y + Math.sin(ang) * 14);
        ctx.lineTo(res.click.x + Math.cos(ang) * 22, res.click.y + Math.sin(ang) * 22);
        ctx.stroke();
      }
      ctx.restore();
    }

    // score label near the centroid
    if (c) {
      const label = res.timedOut ? "MISSED" : `+${res.points}`;
      const sub = res.timedOut
        ? "NO CALL"
        : `${res.distancePx}px · ${res.label}${res.bonus ? ` · +${res.bonus} SPEED` : ""}`;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.textAlign = "center";
      ctx.font = `800 44px ${MONO}`;
      ctx.fillStyle = `rgba(${color},1)`;
      ctx.shadowColor = `rgba(${color},0.6)`;
      ctx.shadowBlur = 24;
      ctx.fillText(label, c.x, c.y - 74);
      ctx.shadowBlur = 0;
      ctx.font = `600 20px ${MONO}`;
      ctx.fillStyle = "rgba(233,251,250,0.82)";
      ctx.fillText(sub, c.x, c.y - 44);
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------- demo
  drawDemo(demo, now) {
    if (!demo) return;
    const { ctx } = this;
    const { phase, targets, centroid, cursor, label } = demo;

    if (phase === "show" || phase === "fade") {
      const alpha = phase === "fade" ? 0.35 : 1;
      for (let i = 0; i < targets.length; i += 1) {
        const p = targets[i];
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = `rgba(${ORANGE},0.8)`;
        ctx.shadowBlur = 26;
        trianglePath(ctx, p.x, p.y, 30);
        ctx.fillStyle = "#ff7a1a";
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255,240,230,0.85)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    if (phase === "recall" || phase === "call") {
      const k = phase === "call" ? 1 : 0.4;
      ctx.save();
      ctx.globalAlpha = k * 0.7;
      for (const p of targets) {
        trianglePath(ctx, p.x, p.y, 26);
        ctx.strokeStyle = `rgba(${TEAL},0.9)`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    if (phase === "call") {
      ctx.save();
      ctx.strokeStyle = `rgba(${GOLD},0.85)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centroid.x, centroid.y, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(centroid.x, centroid.y, 80, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${GOLD},0.35)`;
      ctx.stroke();
      if (label) {
        ctx.font = `800 38px ${MONO}`;
        ctx.textAlign = "center";
        ctx.fillStyle = `rgba(${GOLD},0.95)`;
        ctx.fillText(label, centroid.x, centroid.y - 96);
      }
      ctx.restore();
    }

    if (cursor && phase !== "idle") {
      this.drawCursor(cursor.x, cursor.y, 1 - clamp01(cursor.fade ?? 0));
    }
  }

  drawCursor(x, y, alpha = 1) {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = `rgba(233,251,250,0.9)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 19, y);
    ctx.lineTo(x - 5, y);
    ctx.moveTo(x + 5, y);
    ctx.lineTo(x + 19, y);
    ctx.moveTo(x, y - 19);
    ctx.lineTo(x, y - 5);
    ctx.moveTo(x, y + 5);
    ctx.lineTo(x, y + 19);
    ctx.stroke();
    ctx.fillStyle = "rgba(233,251,250,0.95)";
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawReticle(game) {
    if (!game.pointer || !game.pointer.inside) return;
    const interactive = [
      STATES.ATTRACT, STATES.COUNT, STATES.SHOW, STATES.AIM, STATES.FEEDBACK,
    ].includes(game.state);
    if (!interactive) return;
    this.drawCursor(game.pointer.x, game.pointer.y, 0.55);
  }
}
