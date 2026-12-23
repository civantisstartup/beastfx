import { touch } from "@/lib/beast/touch";
import { createPacer } from "@/lib/pixels";

import { type EyePalette, type EyeState, IRIS_RADIUS, paletteToLinear } from "./eyeState";
import { eyePhotosNow, loadEyePhotos } from "./eyePhotos";
import { bake, compile, photo } from "./gl";
import { BAKE_IRIS, BAKE_IRIS_PHOTO, BAKE_SKIN, BAKE_SKIN_PHOTO } from "./glslBake";
import { EYE_FRAG } from "./glslEye";
import { POST_FRAG } from "./glslPost";
import { bindPointer, createGaze, pointer } from "./pointer";

const UNIFORMS = [
  "uRes",
  "uTime",
  "uOpen",
  "uPupil",
  "uCandle",
  "uDive",
  "uChart",
  "uLit",
  "uPower",
  "uUnit",
  "uMirror",
  "uEnc",
  "uStretch",
  "uCenter",
  "uGaze",
  "uLight",
  "uC0",
  "uC1",
  "uC2",
  "uC3",
  "uIris",
  "uSkin",
] as const;
type U = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
const POST_UNIFORMS = ["uScene", "uRes", "uCenter", "uTime", "uDive", "uUnit", "uEnc"] as const;
type PU = Record<(typeof POST_UNIFORMS)[number], WebGLUniformLocation | null>;

/** live: follows the pointer. rest: dark, draws only when its state changes. still: lit, open, motionless. */
export type EyeMode = "live" | "rest" | "still";

export type EyeRenderer = {
  setPalette: (p: EyePalette) => void;
  setMode: (mode: EyeMode) => void;
  setVisible: (v: boolean) => void;
  destroy: () => void;
};

/** Returns null when WebGL2 is not available: the caller shows the still eye instead. */
export function createEyeRenderer(
  canvas: HTMLCanvasElement,
  state: EyeState,
  palette: EyePalette,
  mode: EyeMode,
): EyeRenderer | null {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  bindPointer();
  const gaze = createGaze();
  let u = {} as U;
  let pu = {} as PU;
  let prog: WebGLProgram | null = null;
  let post: WebGLProgram | null = null;
  let scene: WebGLTexture | null = null;
  let fbo: WebGLFramebuffer | null = null;
  let sceneSize = "";
  let enc = 0;
  let alive = true;
  let ready = false;
  let visible = true;
  let raf = 0;
  let last = 0;
  let time = Math.random() * 40;
  const pacer = createPacer(window.innerWidth < 768);
  /** What the thumb and the speed of the scroll add to the pupil, and to the embers in the air. */
  let pupilMove = 0;
  let stretch = 0;
  let sig = "";
  let rect = canvas.getBoundingClientRect();
  let colors = paletteToLinear(palette);
  let target = colors;

  /** Units 0 and 1: iris and skin. Photographs when they are here, drawn textures until then. */
  function textures() {
    if (!gl || !prog) return;
    const shot = eyePhotosNow();
    let iris: WebGLTexture;
    let skin: WebGLTexture;
    if (shot) {
      const a = photo(gl, shot.iris, "repeat", "clamp");
      iris = bake(gl, BAKE_IRIS_PHOTO, 2048, 512, "repeat", "clamp", a);
      const b = photo(gl, shot.skin, "mirror", "mirror");
      skin = bake(gl, BAKE_SKIN_PHOTO, 1024, 1024, "mirror", "mirror", b);
      gl.deleteTexture(a);
      gl.deleteTexture(b);
    } else {
      iris = bake(gl, BAKE_IRIS, 2048, 512, "repeat", "clamp");
      skin = bake(gl, BAKE_SKIN, 512, 512, "repeat", "repeat");
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, iris);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, skin);
    gl.useProgram(prog);
    gl.uniform1f(u.uMirror, shot ? 1 : 0);
    sig = "";
  }

  function init() {
    if (!gl) return;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    // light is kept in half floats when the device can draw into them
    enc = gl.getExtension("EXT_color_buffer_float") ? 0 : 1;
    prog = compile(gl, EYE_FRAG);
    post = compile(gl, POST_FRAG);
    const p = prog;
    const q = post;
    u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(p, n)])) as U;
    pu = Object.fromEntries(POST_UNIFORMS.map((n) => [n, gl.getUniformLocation(q, n)])) as PU;
    gl.useProgram(prog);
    gl.uniform1i(u.uIris, 0);
    gl.uniform1i(u.uSkin, 1);
    gl.uniform1f(u.uEnc, enc);
    gl.useProgram(post);
    gl.uniform1i(pu.uScene, 2);
    gl.uniform1f(pu.uEnc, enc);
    scene = gl.createTexture();
    fbo = gl.createFramebuffer();
    sceneSize = "";
    textures();
    ready = true;
  }

  /** The eye is drawn into this, then finished on screen. */
  function sceneTarget() {
    if (!gl || !scene || !fbo) return;
    const size = `${canvas.width}x${canvas.height}`;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, scene);
    if (size === sceneSize) return;
    sceneSize = size;
    if (enc)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        canvas.width,
        canvas.height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
    else
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        canvas.width,
        canvas.height,
        0,
        gl.RGBA,
        gl.HALF_FLOAT,
        null,
      );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene, 0);
  }

  function resize() {
    rect = canvas.getBoundingClientRect();
    const dpr = pacer.ratio(rect.width, rect.height, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(rect.width * dpr));
    const h = Math.max(2, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (!gl || !ready || !visible) return;
    const ms = now - (last || now);
    const dt = Math.min(ms / 1000, 0.1);
    last = now;
    const fading = colors !== target;
    if (fading) {
      const k = 1 - Math.exp(-dt / 0.22);
      let far = 0;
      colors = colors.map((c, i) => {
        const t = target[i] ?? c;
        far = Math.max(far, Math.abs(t - c));
        return c + (t - c) * k;
      });
      if (far < 0.002) colors = target;
    }
    rect = canvas.getBoundingClientRect();
    const asp = rect.width / Math.max(rect.height, 1);
    const own = Math.max(0.46 * rect.width, Math.min(0.75 * rect.width, 0.36 * rect.height));
    const half =
      (state.iris > 0 ? (state.iris * rect.width) / (2 * IRIS_RADIUS) : own) * state.scale;
    const unit = half / Math.max(rect.height, 1);
    const cx = state.cx * asp * 0.5;
    const cy = state.cy * 0.5;
    const live = mode === "live";
    const settling = mode === "rest" && gaze.g.ls > 0.004;
    const awake = live || settling;
    const g = awake ? gaze.step(now, dt, rect, cx, cy, unit, live) : gaze.g;
    if (mode === "rest" && !settling) g.ls = 0;
    if (mode === "still")
      Object.assign(g, { gx: 0, gy: 0, lx: cx - 0.2 * Math.min(asp, 1.6), ly: cy + 0.13, ls: 1 });
    // an eye that is not live only draws again when something changed
    const s = state;
    const next = `${canvas.width}x${canvas.height}|${s.open}|${s.pupil}|${s.candle}|${s.dive}|${s.chart}|${s.lit}|${s.power}|${s.scale}|${s.iris}|${s.cx}|${s.cy}`;
    if (!awake && !fading && next === sig) return;
    sig = next;
    if (awake) {
      time += dt;
      // lower the resolution when frames stay slow for a full second
      if (pacer.frame(ms, rect.width, rect.height, window.devicePixelRatio || 1)) resize();
    }
    // on a phone the scroll has weight: the pupil widens with its speed, and tightens while the thumb rests on the glass
    const thumb = live && pointer.touch;
    const want = thumb ? 0.6 * touch.speed - (touch.down ? 0.4 * (1 - touch.speed) : 0) : 0;
    pupilMove += (want - pupilMove) * (1 - Math.exp(-dt / 0.18));
    stretch += ((thumb ? touch.speed : 0) - stretch) * (1 - Math.exp(-dt / 0.12));
    sceneTarget();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.useProgram(prog);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uOpen, s.open);
    gl.uniform1f(u.uPupil, Math.min(Math.max(s.pupil * (1 + pupilMove), 0), 1));
    gl.uniform1f(u.uStretch, stretch);
    gl.uniform1f(u.uCandle, s.candle);
    gl.uniform1f(u.uDive, s.dive);
    gl.uniform1f(u.uChart, s.chart);
    gl.uniform1f(u.uLit, s.lit);
    gl.uniform1f(u.uPower, s.power);
    gl.uniform1f(u.uUnit, unit);
    gl.uniform2f(u.uCenter, cx, cy);
    gl.uniform2f(u.uGaze, g.gx, g.gy);
    gl.uniform3f(u.uLight, g.lx, g.ly, g.ls);
    gl.uniform3fv(u.uC0, colors.slice(0, 3));
    gl.uniform3fv(u.uC1, colors.slice(3, 6));
    gl.uniform3fv(u.uC2, colors.slice(6, 9));
    gl.uniform3fv(u.uC3, colors.slice(9, 12));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the finish: focus, bloom, tone map, grain
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(post);
    gl.uniform2f(pu.uRes, canvas.width, canvas.height);
    gl.uniform2f(pu.uCenter, cx, cy);
    gl.uniform1f(pu.uTime, time);
    gl.uniform1f(pu.uDive, s.dive);
    gl.uniform1f(pu.uUnit, unit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    ready = false;
  };
  const onRestored = () => init();
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  const ro = new ResizeObserver(() => {
    resize();
    sig = "";
  });
  ro.observe(canvas);
  init();
  resize();
  if (!eyePhotosNow()) {
    void loadEyePhotos().then((shot) => {
      if (shot && alive && ready) textures();
    });
  }
  raf = requestAnimationFrame(frame);

  return {
    setPalette: (p) => {
      target = paletteToLinear(p);
    },
    setMode: (m) => {
      mode = m;
      sig = "";
    },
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
