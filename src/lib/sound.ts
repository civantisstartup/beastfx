import { useSyncExternalStore } from "react";

import { defaultPreset } from "@/content/facts";

import { beatGap } from "./pulse";

/** Sound is off until the visitor asks for it, on every visit: nothing is stored. Web Audio only, no file. */
type Rig = { ctx: AudioContext; out: GainNode; noise: AudioBuffer; timer: number; next: number };

let on = false;
let rig: Rig | null = null;
let level = defaultPreset;
let lastBreath = 0;
const listeners = new Set<() => void>();

function build(): Rig | null {
  const Ctx = window.AudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);
  // the hum: two low tones a fifth apart, slowly swelling
  const hum = ctx.createGain();
  hum.gain.value = 0.16;
  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 160;
  hum.connect(low).connect(out);
  for (const [f, g] of [
    [46, 1],
    [69.2, 0.5],
    [92.4, 0.22],
  ] as const) {
    const o = ctx.createOscillator();
    const v = ctx.createGain();
    o.type = "sine";
    o.frequency.value = f;
    v.gain.value = g;
    o.connect(v).connect(hum);
    o.start();
  }
  const swell = ctx.createOscillator();
  const depth = ctx.createGain();
  swell.frequency.value = 0.07;
  depth.gain.value = 0.06;
  swell.connect(depth).connect(hum.gain);
  swell.start();
  // one second of noise, reused by every breath
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return { ctx, out, noise, timer: 0, next: 0 };
}

/** One beat of the heart: two soft thuds. */
function thud(r: Rig, at: number, strength: number) {
  const o = r.ctx.createOscillator();
  const g = r.ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(64, at);
  o.frequency.exponentialRampToValueAtTime(36, at + 0.16);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(strength, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
  o.connect(g).connect(r.out);
  o.start(at);
  o.stop(at + 0.26);
}

function beat(r: Rig) {
  const gap = beatGap(level);
  while (r.next < r.ctx.currentTime + 0.3) {
    r.next = Math.max(r.next, r.ctx.currentTime + 0.05);
    thud(r, r.next, 0.5);
    thud(r, r.next + Math.min(0.2, gap * 0.3), 0.3);
    r.next += gap;
  }
}

function fade(r: Rig, to: number, seconds: number) {
  const t = r.ctx.currentTime;
  r.out.gain.cancelScheduledValues(t);
  r.out.gain.setValueAtTime(r.out.gain.value, t);
  r.out.gain.linearRampToValueAtTime(to, t + seconds);
}

function run() {
  if (!rig) return;
  window.clearInterval(rig.timer);
  const audible = on && !document.hidden;
  if (audible) {
    const r = rig;
    void r.ctx.resume();
    fade(r, 0.5, 1.2);
    r.next = 0;
    r.timer = window.setInterval(() => beat(r), 100);
  } else {
    const r = rig;
    fade(r, 0, 0.3);
    r.timer = window.setTimeout(() => !(on && !document.hidden) && void r.ctx.suspend(), 400);
  }
}

/** Called by the header switch. It is a click, so the browser lets the sound start. */
export function setSound(next: boolean): void {
  if (next && !rig) {
    try {
      rig = build();
    } catch {
      rig = null;
    }
    if (rig) document.addEventListener("visibilitychange", run);
  }
  on = next && rig !== null;
  run();
  listeners.forEach((l) => l());
}

/** The risk dial sets the pace of the heart. */
export function setPulse(next: number): void {
  level = next;
}

/** A soft breath, when a lid opens. */
export function breath(): void {
  if (!on || !rig || document.hidden) return;
  const r = rig;
  const t = r.ctx.currentTime;
  if (t - lastBreath < 0.7) return;
  lastBreath = t;
  const src = r.ctx.createBufferSource();
  const band = r.ctx.createBiquadFilter();
  const g = r.ctx.createGain();
  src.buffer = r.noise;
  src.loop = true;
  band.type = "bandpass";
  band.Q.value = 0.8;
  band.frequency.setValueAtTime(320, t);
  band.frequency.exponentialRampToValueAtTime(900, t + 0.45);
  band.frequency.exponentialRampToValueAtTime(420, t + 1.1);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.09, t + 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
  src.connect(band).connect(g).connect(r.out);
  src.start(t);
  src.stop(t + 1.2);
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSoundOn(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => on,
    () => false,
  );
}
