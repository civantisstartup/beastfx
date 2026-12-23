// rivers.ts: eleven markets, each on its own line, that become one. Canvas 2D, no dependency.
// The glow is light added to light (three strokes, no blur filter), so it stays smooth on a phone, and the single line
// is white-hot by itself because eleven lines really lie on top of each other there.

export type RiverOptions = {
  count: number; world: string;
  vertical: boolean;                    // false: they run from left to right. true: they fall from the top (phones held upright)
  span: [number, number];               // the band the lines share, across their direction, as fractions of the canvas
  from: number; meet: number; out: number;   // along their direction: where they start, where they meet, where the single line ends
  cross: number;                        // where they meet, across their direction
  still?: boolean;
};
/** Place of a line across the canvas, to put its name exactly on it. */
export const lane = (i: number, o: Pick<RiverOptions, "count" | "span">) => o.span[0] + ((i + 0.5) / o.count) * (o.span[1] - o.span[0]);

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
const soft = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };

export function createRivers(canvas: HTMLCanvasElement, o: RiverOptions) {
  const ctx = canvas.getContext("2d")!, rgb = [1, 3, 5].map((i) => parseInt(o.world.slice(i, i + 2), 16)), colour = (a: number, w = 0) => `rgba(${rgb.map((c) => Math.round(c + (255 - c) * w)).join(",")},${a})`;
  const seed = Array.from({ length: o.count }, (_, i) => { const r = (k: number) => { const v = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; return { a: r(1), b: r(2), c: r(3), d: r(4), speed: 0.10 + 0.07 * r(5) }; });
  let W = 0, H = 0, dpr = 1, p = 0, met = -1e9, visible = true, raf = 0, chosen = -1; const lit = new Float32Array(o.count).fill(1);
  const glow = document.createElement("canvas"); glow.width = glow.height = 96;
  { const g = glow.getContext("2d")!, r = g.createRadialGradient(48, 48, 0, 48, 48, 48); r.addColorStop(0, colour(1, 0.75)); r.addColorStop(0.12, colour(0.75, 0.3)); r.addColorStop(0.4, colour(0.2)); r.addColorStop(1, colour(0)); g.fillStyle = r; g.fillRect(0, 0, 96, 96); }
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(3.2e6 / Math.max(W * H, 1))); canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr)); };

  function draw(ms: number) {
    const long = o.vertical ? H : W, wide = o.vertical ? W : H, e = soft(p), end = 1 - (1 - o.out) * e, t = ms / 1000, gap = ((o.span[1] - o.span[0]) / o.count) * wide, bend = o.from + (o.meet - o.from) * 0.16;
    const across = (i: number, u: number) => {
      const s = seed[i], k = soft((u - bend) / (o.meet - bend)) * e, home = lane(i, o) * wide, free = soft((u - o.from) / 0.14) * (1 - k) ** 1.6 * (1 - 0.75 * e);
      const wave = Math.sin(6.283 * (u * (2.1 + s.a) + s.b - t * s.speed)) * 0.55 + Math.sin(6.283 * (u * (5.3 + 2 * s.c) + s.d - t * s.speed * 1.9)) * 0.30 + Math.sin(6.283 * (u * 13.7 + s.a * 9 - t * 0.31)) * 0.10;
      return home + (o.cross * wide - home) * k + (o.still ? 0.8 : 1) * wave * gap * 0.50 * free;
    };
    const spot = (u: number, c: number, r: number, a: number) => { ctx.globalAlpha = a; const x = o.vertical ? c : u * long, y = o.vertical ? u * long : c; ctx.drawImage(glow, x - r, y - r, r * 2, r * 2); };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter"; ctx.lineJoin = "round"; ctx.lineCap = "butt";
    const steps = Math.round(Math.min(150, long / 6)), near = Math.exp(-(ms - met) / 420), base = o.vertical ? 1.5 : 1.7;
    for (let i = 0; i < o.count; i++) {
      lit[i] += ((chosen < 0 ? 1 : chosen === i ? 1.7 : 0.22) - lit[i]) * (o.still ? 1 : 0.14);
      const line = new Path2D();
      for (let j = 0; j <= steps; j++) { const u = o.from + ((end - o.from) * j) / steps, c = across(i, u); if (o.vertical) line.lineTo(c, u * long); else line.lineTo(u * long, c); }
      ctx.globalAlpha = 1;
      const halo = (1 - 0.72 * e) * (1 + near) * lit[i]; for (const [width, alpha] of [[10, 0.028], [6, 0.045], [3.2, 0.085]]) { ctx.strokeStyle = colour(alpha * halo); ctx.lineWidth = base * width; ctx.stroke(line); }
      ctx.strokeStyle = colour(Math.min(1, (0.62 + 0.3 * near) * lit[i]), 0.12); ctx.lineWidth = base; ctx.stroke(line);
      if (!o.still) for (let k = 0; k < 2; k++) { const f = (t * (0.085 + 0.05 * seed[i].c) + seed[i].a + k * 0.5) % 1, u = o.from + (end - o.from) * f; spot(u, across(i, u), 13 + 5 * e, Math.min(1, f * 12, (1 - f) * 12) * (0.9 - 0.45 * e) * Math.min(1, lit[i])); }
    }
    const age = (ms - met) / 1000, c = o.cross * wide, joined = clamp((e - 0.8) * 5);
    if (joined) { ctx.globalAlpha = 0.8 * joined; const a = (o.meet - 0.05) * long, b = (end + 0.03) * long, r = base * 20; if (o.vertical) ctx.drawImage(glow, c - r, a, r * 2, b - a); else ctx.drawImage(glow, a, c - r, b - a, r * 2); }
    if (age < 1.6) { // the meeting: a burst, then a wave that runs on along the single line and back up the eleven others
      spot(o.meet, c, 60 + 240 * (1 - Math.exp(-age * 5)), 0.9 * Math.exp(-age * 3.6));
      const go = age * 1.1; if (o.meet + go * 0.5 < o.out) spot(o.meet + go * 0.5, c, 34, Math.exp(-age * 1.5));
      for (let i = 0; i < o.count; i++) { const u = o.meet - go * (o.meet - o.from); if (u > o.from) spot(u, across(i, u), 22, 0.8 * clamp(age * 5 - 0.6) * Math.exp(-age * 1.8)); }
    }
    // no line ever starts or stops with a hard edge
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "destination-out";
    const fade = (a: number, b: number) => { const g = o.vertical ? ctx.createLinearGradient(0, a * H, 0, b * H) : ctx.createLinearGradient(a * W, 0, b * W, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000"); ctx.fillStyle = g; const x = Math.min(a, b), w = Math.abs(b - a) + 0.001; if (o.vertical) ctx.fillRect(0, x * H, W, w * H); else ctx.fillRect(x * W, 0, w * W, H); };
    if (e > 0.001 && e < 0.999) fade(end - 0.10, end); if (o.from > 0) fade(o.from + 0.03, o.from);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
  const frame = (ms: number) => { raf = visible ? requestAnimationFrame(frame) : 0; draw(ms); };
  const watch = new ResizeObserver(() => { size(); draw(o.still ? 0 : performance.now()); }); size(); watch.observe(canvas); if (!o.still) raf = requestAnimationFrame(frame);
  return {
    /** 0 = eleven separate lines, 1 = one line. Tie it to the scroll. The burst plays by itself when it reaches 1. */
    set(v: number) { const n = clamp(v); if (n >= 1 && p < 1 && !o.still) met = performance.now(); p = n; if (o.still) draw(0); },
    /** Lights one line and dims the others, for a name under the mouse or the thumb. -1 brings them all back. */
    focus(i: number) { chosen = i; if (o.still) draw(0); },
    setVisible(v: boolean) { visible = v; if (v && !raf && !o.still) raf = requestAnimationFrame(frame); },
    destroy() { visible = false; cancelAnimationFrame(raf); watch.disconnect(); },
  };
}
