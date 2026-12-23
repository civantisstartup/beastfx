import { paletteToLinear } from "../eye/eyeState";
import { compile } from "../eye/gl";
import { createPacer } from "@/lib/pixels";

import { bindPointer, pointer, torchIdle } from "../eye/pointer";
import { WALL_FRAG } from "./glslWall";
import { createWallModel, FALL_END, wallGrid, type WallControl } from "./wallModel";

const UNIFORMS = [
  "uRes",
  "uGrid",
  "uBox",
  "uLight",
  "uEye",
  "uTime",
  "uFall",
  "uC0",
  "uC1",
  "uC2",
  "uC3",
  "uData",
] as const;
type U = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

export type WallRenderer = { setVisible: (v: boolean) => void; destroy: () => void };

/** Returns null without WebGL2: the text beside the wall tells the same story. */
export function createWallRenderer(
  canvas: HTMLCanvasElement,
  ctl: WallControl,
  still: boolean,
): WallRenderer | null {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  bindPointer();
  const colors = paletteToLinear("gold");
  let u = {} as U;
  let tex: WebGLTexture | null = null;
  let grid = wallGrid(false);
  let model = createWallModel(grid.cols, grid.rows);
  let ready = false;
  let visible = true;
  let dirty = true;
  let raf = 0;
  let last = 0;
  let time = 0;
  let reading = -1;
  let shut = true;
  const pacer = createPacer(window.innerWidth < 768);
  let rect = canvas.getBoundingClientRect();
  const light = { x: rect.width * 0.6, y: rect.height * 0.4 };

  function init() {
    if (!gl) return;
    gl.bindVertexArray(gl.createVertexArray());
    const prog = compile(gl, WALL_FRAG);
    u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(prog, n)])) as U;
    gl.useProgram(prog);
    gl.uniform1i(u.uData, 0);
    gl.uniform3fv(u.uC0, colors.slice(0, 3));
    gl.uniform3fv(u.uC1, colors.slice(3, 6));
    gl.uniform3fv(u.uC2, colors.slice(6, 9));
    gl.uniform3fv(u.uC3, colors.slice(9, 12));
    tex = null;
    ready = true;
    resize();
  }

  /** One texel per scale. Made again when the wall turns from 31 x 23 to 23 x 31. */
  function layout() {
    if (!gl) return;
    const next = wallGrid(rect.width < 768);
    if (tex && next.cols === grid.cols) return;
    grid = next;
    model = createWallModel(grid.cols, grid.rows);
    if (tex) gl.deleteTexture(tex);
    tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      grid.cols,
      grid.rows,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      model.data,
    );
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    canvas.dataset["grid"] = `${grid.cols}x${grid.rows}`;
  }

  function resize() {
    rect = canvas.getBoundingClientRect();
    const dpr = pacer.ratio(rect.width, rect.height, window.devicePixelRatio || 1);
    canvas.width = Math.max(2, Math.round(rect.width * dpr));
    canvas.height = Math.max(2, Math.round(rect.height * dpr));
    if (ready) layout();
    dirty = true;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (!gl || !ready || !visible || (still && !dirty)) return;
    dirty = false;
    const ms = now - (last || now);
    const dt = Math.min(ms / 1000, 0.1);
    last = now;
    time += dt;
    rect = canvas.getBoundingClientRect();
    const idle = torchIdle(now);
    let lx = pointer.x - rect.left;
    let ly = pointer.y - rect.top;
    if (still) {
      lx = rect.width * 0.6;
      ly = rect.height * 0.36;
    } else if (idle) {
      lx = rect.width * (0.5 + 0.36 * Math.sin(time * 0.23));
      ly = rect.height * (0.42 + 0.28 * Math.sin(time * 0.31 + 1.3));
    }
    const k = still ? 1 : 1 - Math.exp(-dt / (idle ? 0.9 : 0.07));
    light.x += (lx - light.x) * k;
    light.y += (ly - light.y) * k;
    // lower the resolution when frames stay slow for a full second
    if (!still && pacer.frame(ms, rect.width, rect.height, window.devicePixelRatio || 1)) resize();
    // the scales fall into place on the clock, once: before that the wall is empty, and nothing reads it
    const fall = still ? FALL_END : ctl.fallAt === null ? -1 : (now - ctl.fallAt) / 1000;
    const state = model.step(dt, ctl.s, still, fall < FALL_END);
    if (state.reading !== reading) {
      reading = state.reading;
      if (reading >= 0) ctl.read?.(reading, 0);
    }
    if (!still && shut && state.open > 0) ctl.match?.(((state.col + 0.5) / grid.cols) * 2 - 1);
    shut = state.open <= 0;
    canvas.dataset["alive"] = String(state.alive);
    const px = canvas.width / Math.max(rect.width, 1);
    const cw = canvas.width / (grid.cols + 0.5);
    const ch = Math.min(canvas.height / grid.rows, cw * 1.06);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      grid.cols,
      grid.rows,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      model.data,
    );
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform2f(u.uGrid, grid.cols, grid.rows);
    gl.uniform4f(
      u.uBox,
      0,
      grid.cols > grid.rows ? (canvas.height - ch * grid.rows) / 2 : 0,
      cw,
      ch,
    );
    gl.uniform3f(u.uLight, light.x * px, light.y * px, 1);
    gl.uniform3f(u.uEye, state.col, state.row, state.open);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uFall, Math.min(fall, 60));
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
  raf = requestAnimationFrame(frame);

  return {
    setVisible: (v) => {
      visible = v;
      last = 0;
      dirty = true;
    },
    destroy: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    },
  };
}
