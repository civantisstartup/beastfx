import { hexToLinear } from "../eye/eyeState";
import { compile } from "../eye/gl";
import { bindPointer, pointer } from "../eye/pointer";
import { METAL_FRAG } from "./glslMetal";

export type Metal = "gold" | "obsidian" | "chrome";

/** base: the brushed face. spec: what the edges throw back. sharp: how tight the light is on the face. */
const METALS: Record<Metal, { base: string; spec: string; sharp: number }> = {
  gold: { base: "#f2b544", spec: "#ffedbd", sharp: 0.25 },
  obsidian: { base: "#2a1410", spec: "#ffd0a6", sharp: 1 },
  chrome: { base: "#aebfd8", spec: "#d6e8ff", sharp: 0.6 },
};

const UNIFORMS = ["uText", "uRes", "uLight", "uBase", "uSpec", "uBevel", "uSharp", "uTime"] as const;
type U = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

const FONT = (px: number) => `860 expanded ${px}px "Archivo Variable"`;

export type MetalRenderer = { setVisible: (v: boolean) => void; destroy: () => void };

/** Returns null without WebGL2: the caller shows the real heading instead. */
/** sweep: the light crosses the name once when it first shows, before the scroll and the pointer take over. */
export function createMetalRenderer(canvas: HTMLCanvasElement, lines: string[], metal: Metal, still: boolean, sweep = false): MetalRenderer | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  bindPointer();
  let u = {} as U;
  let tex: WebGLTexture | null = null;
  let ready = false;
  let visible = true;
  let alive = true;
  let raf = 0;
  let last = 0;
  let bevel = 4;
  let drawn = "";
  let began = 0;
  let rect = canvas.getBoundingClientRect();
  const light = { x: -rect.width, y: rect.height * 0.35 };

  /** The letters, drawn once per size: sharp in red, blurred in green. */
  function letters() {
    if (!gl || !tex) return;
    const w = canvas.width;
    const h = canvas.height;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    if (!x) return;
    const spaced = (px: number) => {
      x.font = FONT(px);
      if ("letterSpacing" in x) x.letterSpacing = `${(-0.03 * px).toFixed(2)}px`;
    };
    spaced(100);
    const wide = Math.max(...lines.map((l) => x.measureText(l).width));
    const cap = x.measureText("H").actualBoundingBoxAscent;
    const lead = cap * 1.2;
    const block = cap + (lines.length - 1) * lead;
    const k = Math.min((w * 0.99) / wide, (h * 0.9) / block);
    spaced(100 * k);
    const top = (h - block * k) / 2 + cap * k;
    const blur = Math.max(3, 100 * k * 0.085);
    bevel = blur * 0.5;
    x.fillStyle = "#000";
    x.fillRect(0, 0, w, h);
    x.shadowColor = "#00ff00";
    x.shadowBlur = blur;
    x.shadowOffsetX = w * 2;
    lines.forEach((l, i) => x.fillText(l, -w * 2, top + i * lead * k));
    x.shadowColor = "transparent";
    x.shadowBlur = 0;
    x.shadowOffsetX = 0;
    x.globalCompositeOperation = "lighter";
    x.fillStyle = "#ff0000";
    lines.forEach((l, i) => x.fillText(l, 0, top + i * lead * k));
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    drawn = "";
  }

  function init() {
    if (!gl) return;
    gl.bindVertexArray(gl.createVertexArray());
    const prog = compile(gl, METAL_FRAG);
    u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(prog, n)])) as U;
    gl.useProgram(prog);
    const m = METALS[metal];
    gl.uniform1i(u.uText, 0);
    gl.uniform3fv(u.uBase, hexToLinear(m.base));
    gl.uniform3fv(u.uSpec, hexToLinear(m.spec));
    gl.uniform1f(u.uSharp, m.sharp);
    gl.activeTexture(gl.TEXTURE0);
    tex = gl.createTexture();
    ready = true;
    resize();
  }

  function resize() {
    rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(2, Math.round(rect.width * dpr));
    const h = Math.max(2, Math.round(rect.height * dpr));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    if (ready) letters();
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (!gl || !ready || !visible) return;
    const dt = Math.min((now - (last || now)) / 1000, 0.1);
    last = now;
    rect = canvas.getBoundingClientRect();
    const vh = window.innerHeight;
    // the light crosses from left to right as the title scrolls by; the pointer takes over when it moves
    const pass = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
    const held = !pointer.touch && pointer.seen && now - pointer.movedAt < 2600;
    let lx = (-0.2 + 1.4 * pass) * rect.width;
    let ly = rect.height * 0.3;
    if (sweep && !still && !began) began = now;
    const crossing = sweep && !still && now - began < 1700;
    if (still) lx = rect.width * 0.3;
    else if (crossing) lx = (-0.25 + 1.5 * ((now - began) / 1700)) * rect.width;
    else if (held && !crossing) {
      lx = pointer.x - rect.left;
      ly = pointer.y - rect.top;
    }
    const k = still || crossing ? 1 : 1 - Math.exp(-dt / (held ? 0.08 : 0.3));
    light.x += (lx - light.x) * k;
    light.y += (ly - light.y) * k;
    const sig = `${canvas.width}|${light.x.toFixed(1)}|${light.y.toFixed(1)}`;
    if (sig === drawn) return;
    drawn = sig;
    const px = canvas.width / Math.max(rect.width, 1);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform3f(u.uLight, light.x * px, light.y * px, 1);
    gl.uniform1f(u.uBevel, bevel);
    gl.uniform1f(u.uTime, now / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    ready = false;
  };
  const onRestored = () => init();
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  init();
  // the letters need the real typeface
  void document.fonts.load(FONT(100), lines.join("")).then(() => {
    if (alive && ready) letters();
  });
  raf = requestAnimationFrame(frame);

  return {
    setVisible: (v) => {
      visible = v;
      last = 0;
    },
    destroy: () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    },
  };
}
