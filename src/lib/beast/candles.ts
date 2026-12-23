// candles.ts: a price that builds itself candle by candle, in light. Canvas 2D, no dependency.
// A rising candle is a tube of light in the robot's colour. A falling one is unlit metal. The one being formed is alive.

/** Open, high, low, close. Any unit: `y` turns a value into a height on the canvas. */
export type Candle = readonly [open: number, high: number, low: number, close: number];

/** The Invincible, "One shot": 0 is the entry, +130 the target, -260 the stop. The entry is the close of the sixth candle. */
export const SHOT: Candle[] = [
  [-36, -20, -44, -24], [-24, -14, -46, -40], [-40, -16, -50, -20], [-20, -4, -30, -12], [-12, -6, -38, -30], [-30, 6, -36, 0],
  [0, 30, -8, 22], [22, 26, -22, -14], [-14, -4, -60, -50], [-50, -22, -76, -32], [-32, -24, -98, -84], [-84, -40, -96, -48],
  [-48, -2, -56, -10], [-10, 34, -20, 26], [26, 36, -4, 6], [6, 66, 0, 58], [58, 96, 44, 86], [86, 130, 78, 130],
];
/** My AI Gold, Drawdown Guard: the value of the account. 0 is the limit, touched by the close of the last candle. */
export const GUARD: Candle[] = [
  [56, 76, 46, 70], [70, 82, 56, 62], [62, 100, 58, 94], [94, 112, 84, 104], [104, 110, 82, 90], [90, 136, 86, 128], [128, 158, 120, 150], [150, 156, 126, 136], [136, 186, 132, 178], [178, 214, 170, 206],
  [206, 216, 182, 192], [192, 240, 188, 232], [232, 246, 206, 214], [214, 230, 190, 222], [222, 226, 160, 168], [168, 196, 150, 188], [188, 192, 104, 114], [114, 138, 92, 126], [126, 130, 44, 54], [54, 60, 0, 0],
];
/** Unstoppable Portfolio, the EURUSD chart that hosts everything: an ordinary market, from 30 to 84, going nowhere in particular. */
export const HOUR: Candle[] = [
  [38, 52, 30, 47], [47, 55, 41, 44], [44, 63, 40, 60], [60, 72, 55, 68], [68, 71, 50, 54], [54, 58, 36, 41], [41, 49, 33, 46],
  [46, 66, 44, 62], [62, 80, 58, 76], [76, 84, 66, 70], [70, 74, 52, 57], [57, 69, 53, 66], [66, 70, 47, 50], [50, 61, 45, 58],
];
/** Two candles become one, as on a higher timeframe. Used on phones: fewer candles, twice as wide, same story. */
export const halve = (s: Candle[]): Candle[] => s.reduce<Candle[]>((r, c, i) => (i % 2 ? [...r.slice(0, -1), [r[r.length - 1][0], Math.max(r[r.length - 1][1], c[1]), Math.min(r[r.length - 1][2], c[2]), c[3]]] : [...r, c]), []);

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, i) => v + (b[i] - v) * t) as Rgb;
const css = (c: Rgb, a = 1) => `rgba(${c.map((v) => Math.round(v)).join()},${a.toFixed(3)})`;
const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const NIGHT = hex("#050403"), BONE = hex("#f3ead7"), UNLIT = hex("#3a2a14"), EDGE = hex("#8a6a3c");

export type CandleOptions = {
  series: Candle[];
  world: string;                        // "#f2b544", "#ff5a2b" or "#5b97ff"
  x: [number, number];                  // left and right end of the series, as fractions of the canvas
  y: (value: number) => number;         // height of a value, as a fraction of the canvas, from the top
  past?: number;                        // candles before this index are drawn dimmer
  still?: boolean;
  onClose?: (index: number, up: boolean, pan: number) => void;
};

export function createCandles(canvas: HTMLCanvasElement, o: CandleOptions) {
  const ctx = canvas.getContext("2d")!, n = o.series.length, world = hex(o.world), hot = mix(world, [255, 250, 236], 0.55), deep = mix(world, NIGHT, 0.62);
  const closedAt = new Float64Array(n).fill(-1e9);
  let W = 0, H = 0, dpr = 1, p = 0, done = 0, flare = -1, dark = 0, visible = true, raf = 0, tip: { x: number; y: number } | null = null;
  const glow = document.createElement("canvas"); glow.width = glow.height = 128;
  { const g = glow.getContext("2d")!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, css(world, 0.85)); r.addColorStop(0.35, css(world, 0.32)); r.addColorStop(1, css(world, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }

  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(4e6 / Math.max(W * H, 1)));
    canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
  };
  /** Where the price is after a fraction `u` of the candle: open, first extreme, second extreme, close. */
  const walk = ([a, h, l, c]: Candle, u: number) => {
    const path = c >= a ? [a, l, h, c] : [a, h, l, c], d = path.slice(1).map((v, i) => Math.abs(v - path[i])), all = d.reduce((x, y) => x + y, 0) || 1;
    let left = u * all, hi = a, lo = a, now = a;
    for (let i = 0; i < 3; i++) { const k = d[i] ? clamp(left / d[i]) : 1; now = path[i] + (path[i + 1] - path[i]) * k; hi = Math.max(hi, now); lo = Math.min(lo, now); left -= d[i]; if (left <= 0) break; }
    return [a, hi, lo, now] as const;
  };

  function draw(ms: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); tip = null;
    const x0 = o.x[0] * W, step = ((o.x[1] - o.x[0]) * W) / n, w = Math.max(3, step * 0.62), at = clamp(p) * n, t = ms / 1000;
    for (let i = 0; i < n; i++) {
      const u = clamp(at - i); if (u <= 0) break;
      const forming = u < 1, [a, hi, lo, c0] = walk(o.series[i], u), span = o.series[i][1] - o.series[i][2];
      const c = forming && !o.still ? clamp(c0 + span * 0.045 * (Math.sin(t * 5.1 + i) + Math.sin(t * 8.7 + i * 2)), lo, hi) : c0;   // it never stands perfectly still
      const up = c >= a, cx = x0 + (i + 0.5) * step, left = cx - w / 2, yo = o.y(a) * H, yc = o.y(c) * H, top = Math.min(yo, yc), h = Math.max(Math.abs(yc - yo), 1.5), yh = o.y(hi) * H, yl = o.y(lo) * H;
      const flash = Math.exp(-(ms - closedAt[i]) / 170), wave = flare < 0 ? 0 : Math.exp(-(((n - 1 - i) / n - flare * 1.35) ** 2) * 46), power = clamp((i < (o.past ?? 0) ? 0.5 : 1) * (1 - dark * clamp(1.6 * dark - (n - 1 - i) / n + 0.2)), 0.04) , lift = clamp(flash * 0.8 + wave + (forming ? 0.25 : 0));
      const thin = Math.max(1.4, w * 0.085);
      if (up) {
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = power * (0.26 + 0.60 * lift);
        ctx.drawImage(glow, cx - w * 1.9, top - w * 1.5, w * 3.8, h + w * 3); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = power;
        const wick = ctx.createLinearGradient(0, yh, 0, yl); wick.addColorStop(0, css(mix(world, hot, 0.5 + 0.5 * lift), 0.35)); wick.addColorStop(0.25, css(mix(world, hot, lift))); wick.addColorStop(0.75, css(world)); wick.addColorStop(1, css(world, 0.3));
        ctx.fillStyle = wick; ctx.fillRect(cx - thin / 2, yh, thin, yl - yh);
        ctx.fillStyle = css(NIGHT); ctx.globalAlpha = 1; ctx.fillRect(left, top, w, h); ctx.globalAlpha = power;
        const body = ctx.createLinearGradient(0, top, 0, top + h); body.addColorStop(0, css(mix(world, hot, 0.65 + 0.35 * lift))); body.addColorStop(0.4, css(mix(world, hot, 0.5 * lift))); body.addColorStop(1, css(mix(deep, world, 0.25 + 0.6 * lift)));
        ctx.fillStyle = body; ctx.fillRect(left, top, w, h);
        if (w > 7) { // glass: a core of light, a bright left edge, a shaded right one
          const core = ctx.createLinearGradient(left, 0, left + w, 0); core.addColorStop(0, css(BONE, 0.42)); core.addColorStop(0.09, css(BONE, 0.05)); core.addColorStop(0.36, css(hot, 0.34 + 0.3 * lift)); core.addColorStop(0.62, css(hot, 0)); core.addColorStop(1, css(NIGHT, 0.55));
          ctx.fillStyle = core; ctx.fillRect(left, top, w, h);
          ctx.fillStyle = css(BONE, 0.85); ctx.fillRect(left, top, w, Math.min(1.4, h)); ctx.fillStyle = css(NIGHT, 0.4); ctx.fillRect(left, top + h - 1.4, w, 1.4);
        }
      } else {
        ctx.globalAlpha = power * (0.85 + 0.15 * lift); ctx.fillStyle = css(mix(EDGE, BONE, 0.25 * lift)); ctx.fillRect(cx - thin / 2, yh, thin, yl - yh);
        ctx.fillStyle = css(NIGHT); ctx.globalAlpha = 1; ctx.fillRect(left, top, w, h); ctx.globalAlpha = power;
        const body = ctx.createLinearGradient(left, 0, left + w, 0); body.addColorStop(0, css(mix(UNLIT, EDGE, 0.55))); body.addColorStop(0.22, css(mix(UNLIT, NIGHT, 0.15))); body.addColorStop(1, css(mix(UNLIT, NIGHT, 0.6)));
        ctx.fillStyle = body; ctx.fillRect(left, top, w, h); ctx.strokeStyle = css(mix(EDGE, BONE, 0.35 * lift)); ctx.lineWidth = 1.2; if (h > 2.4) ctx.strokeRect(left + 0.6, top + 0.6, w - 1.2, h - 1.2);
      }
      ctx.globalAlpha = 1;
      if (forming || i === n - 1) tip = { x: cx, y: yc };
      if (forming) { // the price itself: a point of light, and a line that looks ahead
        const line = ctx.createLinearGradient(cx, 0, Math.min(W, cx + step * 7), 0); line.addColorStop(0, css(BONE, 0.5)); line.addColorStop(1, css(BONE, 0));
        ctx.fillStyle = line; ctx.fillRect(cx + w / 2, yc - 0.6, step * 7, 1.2);
        ctx.globalCompositeOperation = "lighter"; ctx.drawImage(glow, cx - w * 1.5, yc - w * 1.5, w * 3, w * 3); ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = css(mix(BONE, [255, 255, 255], 0.6)); ctx.fillRect(left - 1, yc - 1, w + 2, 2);
      }
    }
  }
  const frame = (ms: number) => { raf = visible ? requestAnimationFrame(frame) : 0; draw(ms); };
  const watch = new ResizeObserver(() => { size(); draw(performance.now()); }); size(); watch.observe(canvas); if (!o.still) raf = requestAnimationFrame(frame);
  return {
    /** 0 = nothing yet, 1 = every candle closed. Tie it to the scroll. */
    set(v: number) {
      const before = done; p = clamp(v); done = Math.floor(p * n + 1e-6);
      if (done > before) for (let i = before; i < done; i++) { closedAt[i] = performance.now(); if (done - before < 3) o.onClose?.(i, o.series[i][3] >= o.series[i][0], (o.x[0] + ((i + 0.5) / n) * (o.x[1] - o.x[0])) * 2 - 1); }
      if (o.still) draw(0);
    },
    /** A wave of light running back through the candles, 0 to 1. -1 switches it off. */
    flare(v: number) { flare = v; },
    /** The light leaves the candles, from the last to the first, 0 to 1. */
    dark(v: number) { dark = clamp(v); },
    /** Where the last price is, in CSS pixels. */
    tip: () => tip,
    setVisible(v: boolean) { visible = v; if (v && !raf && !o.still) raf = requestAnimationFrame(frame); },
    destroy() { visible = false; cancelAnimationFrame(raf); watch.disconnect(); },
  };
}
