// soundscape.ts: every sound of the site, made on the spot with Web Audio. No file to download.
// One room (the same reverb for everything), one key (F sharp), four materials: skin, breath, heart, metal.
// Rule of the mix: silence is part of the score, and two big sounds never play together.

export type World = "night" | "gold" | "ember" | "volt";
const ROOT = 46.25;                                                       // F sharp 1
const note = (semitones: number) => ROOT * 2 ** (semitones / 12);
const SCALE = [36, 39, 41, 43, 46, 48, 51, 53, 55, 58, 60];               // F sharp minor pentatonic, three octaves up
const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);

// --- the voice of the beast, made sample by sample. Two folds beat in the throat, one for the note, one for the growl; a long muzzle colours them.
type Curve = readonly (readonly [number, number])[];
const along = (t: number, c: Curve) => { let i = 1; while (i < c.length - 1 && t > c[i][0]) i++; const a = c[i - 1], b = c[i], k = clamp((t - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k); };
const by = (c: Curve, k: number): Curve => c.map(([t, v]) => [t, v * k] as const);
type Voice = Record<"env" | "note" | "loose" | "uneven" | "growl" | "depth" | "mouth" | "bright" | "breath" | "spit" | "push", Curve>;
const ROAR: Voice = {                                                     // seconds, value. A growl under the claws, the jaws open, two long pushes, then a growl that sinks
  env: [[0, 0], [0.05, 0.30], [0.26, 0.42], [0.58, 1], [0.98, 0.82], [1.45, 1], [2.10, 0.90], [2.75, 0.62], [3.35, 0.42], [4.10, 0.20], [4.70, 0]],
  note: [[0, 47], [0.26, 56], [0.58, 98], [0.98, 85], [1.45, 94], [2.1, 79], [2.8, 57], [3.5, 45], [4.7, 34]], loose: [[0, 0.074], [0.58, 0.060], [2.1, 0.056], [2.9, 0.051], [4.7, 0.046]], uneven: [[0, 0.70], [0.58, 0.68], [2.1, 0.70], [4.7, 0.86]],
  growl: [[0, 19], [0.26, 24], [0.58, 41], [1.45, 35], [2.1, 28], [2.9, 19], [3.7, 14], [4.7, 10]], depth: [[0, 0.95], [0.26, 0.88], [0.58, 0.42], [1.45, 0.48], [2.1, 0.62], [2.9, 0.92], [4.7, 0.99]],
  mouth: [[0, 0.62], [0.26, 0.70], [0.58, 1.06], [1.45, 1.04], [2.25, 0.92], [3.10, 0.78], [4.70, 0.68]], bright: [[0, 0.27], [0.26, 0.33], [0.58, 0.66], [1.45, 0.62], [2.25, 0.47], [3.3, 0.35], [4.7, 0.25]],
  breath: [[0, 0.010], [0.26, 0.019], [0.58, 0.048], [1.75, 0.043], [2.7, 0.026], [3.6, 0.016], [4.7, 0.007]], spit: [[0, 0.36], [0.58, 0.56], [2.1, 0.51], [3.1, 0.41], [4.7, 0.31]], push: [[0, 0.63], [0.58, 0.92], [1.55, 0.87], [2.8, 0.70], [4.7, 0.60]],
};
const CRY: Voice = {                                                      // over it, the cry of something enormous: almost a trumpet, only while the jaws are open
  ...ROAR, env: [[0, 0], [0.44, 0], [0.70, 0.85], [1.00, 0.70], [1.45, 1], [2.00, 0.80], [2.70, 0.20], [3.10, 0], [4.70, 0]], note: [[0, 142], [0.44, 152], [0.72, 241], [1.02, 210], [1.45, 229], [2.1, 182], [2.8, 128], [4.7, 111]],
  loose: [[0, 0.046], [4.7, 0.042]], uneven: [[0, 0.75], [4.7, 0.75]], growl: [[0, 27], [1.45, 31], [4.7, 22]], depth: [[0, 0.30], [1.45, 0.36], [2.7, 0.55], [4.7, 0.60]], breath: [[0, 0.017], [4.7, 0.017]],
};
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
/** `run(n)` makes the next n samples and says whether it is finished: a little on every frame, and the page never stutters. */
function throatOf(sr: number, size: number, o: Voice, seed: number) {
  const N = Math.floor(o.env[o.env.length - 1][0] * sr), out = new Float32Array(N), rnd = dice(seed), hz = [322, 574, 874, 1244, 2206, 2915, 3197, 4610], wide = [79, 65, 66, 142, 264, 215, 450, 525], loud = [0.55, 1.46, 1.76, 0.68, 2.67, 1.01, 0.88, 0.42], n = hz.length;
  const z1 = new Float64Array(n), z2 = new Float64Array(n), c1 = new Float64Array(n), c2 = new Float64Array(n), g = new Float64Array(n), up = 44100 / sr, soft = 1 - 0.45 ** up, lean = 1 - 0.06 * up;
  let i = 0, next = 0, age = 1e9, amp = 0, odd = 1, beat = 0, bage = 1e9, bamp = 1, px = 0, lp = 0, slow = 0, env = 0, breath = 0, spit = 0, push = 1, depth = 0;
  return { out, run(count: number) {
    for (const end = Math.min(N, i + count); i < end; i++) {
      const t = i / sr;
      if (i % 32 === 0) {
        slow += (rnd() * 2 - 1 - slow) * 0.02 * up; env = along(t, o.env); breath = along(t, o.breath); spit = along(t, o.spit); push = along(t, o.push); depth = along(t, o.depth); const m = along(t, o.mouth) * size * (1 + 0.15 * slow), b = along(t, o.bright);
        for (let k = 0; k < n; k++) { const w = (2 * Math.PI * Math.min(hz[k] * m, sr * 0.45)) / sr, r = Math.exp((-Math.PI * wide[k] * (0.8 + 0.5 * b)) / sr); c1[k] = 2 * r * Math.cos(w); c2[k] = -r * r; g[k] = (1 - r) * loud[k] * (k > 2 ? b ** (0.35 * (k - 2)) : 1) * (k % 2 ? -9 : 9); }
      }
      if (i >= next) { age = 0; odd = -odd; amp = (0.62 + 0.55 * rnd()) * (odd > 0 ? 1 : along(t, o.uneven)); next = i + (sr / (along(t, o.note) * (1 + 0.3 * slow))) * (1 + along(t, o.loose) * (rnd() * 2 - 1)); }
      if (i >= beat) { bage = 0; bamp = 0.72 + 0.5 * rnd(); beat = i + (sr / (along(t, o.growl) * (1 + 0.3 * slow))) * (1 + 0.14 * (rnd() * 2 - 1)); }
      const a = age++ / sr, b = bage++ / sr, w = rnd() * 2 - 1; lp += (w - lp) * soft;
      const edge = a < 0.0005 ? a / 0.0005 : Math.exp(-(a - 0.0005) / 0.0014), flap = 1 - depth + depth * bamp * 1.5 * Math.min(b / 0.002, 1) * Math.exp(-Math.max(b - 0.004, 0) / 0.0125);
      const x = (amp * edge * 1.4 + lp * (amp * Math.exp(-a / 0.0035) * spit + breath)) * flap, d = (x - lean * px) / up; px = x;
      let y = 0; for (let k = 0; k < n; k++) { const v = d * g[k] + c1[k] * z1[k] + c2[k] * z2[k]; z2[k] = z1[k]; z1[k] = v; y += v; }
      out[i] = Math.tanh(y * push * up) * env;
    }
    return i >= N;
  } };
}
/** One claw, high and sharp: an edge, a blade that screams upwards as it scrapes, air split open, skin tearing behind, then the steel that keeps ringing. */
function clawOf(sr: number) {
  const N = Math.floor(0.9 * sr), out = new Float32Array(N), rnd = dice(5), tau = 2 * Math.PI, steel = [3620, 4570, 5710, 7080, 8690, 10400, 12500], n = steel.length, y1 = new Float64Array(n), y2 = new Float64Array(n), c1 = new Float64Array(n), c2 = new Float64Array(n), g = new Float64Array(n);
  const band = (f: number, w: number) => { let a = 0, b = 0, c = 0, d = 0, k = 0; const set = (nf: number, nw: number) => { const r = Math.exp((-Math.PI * nw) / sr); c = 2 * r * Math.cos((tau * Math.min(nf, sr * 0.45)) / sr); d = -r * r; k = (1 - r) * 5; }; set(f, w); return { set, run(x: number) { const y = k * x + c * a + d * b; b = a; a = y; return y; } }; };
  const air = band(3000, 1500), t1 = band(2400, 420), t2 = band(4300, 650), t3 = band(7600, 1100); let i = 0, hp = 0, px = 0, slip = 0, grip = 1, next = 0;
  return { out, run(count: number) { for (const end = Math.min(N, i + count); i < end; i++) {
    const t = i / sr, w = rnd() * 2 - 1, k = Math.min(t / 0.075, 1);
    if (i % 8 === 0) {
      const glide = 0.74 + 0.42 * k * k * (3 - 2 * k) - 0.05 * Math.min(Math.max(t - 0.075, 0) / 0.5, 1); const wear = 1 - Math.min(Math.max(t - 0.040, 0) / 0.022, 1); air.set(3400 * 3.5 ** k * Math.exp(-Math.max(t - 0.075, 0) / 0.12), 1500 + 2600 * k);
      for (let m = 0; m < n; m++) { const r = Math.exp((-Math.PI * (wear * (64 + m * 20) + (1 - wear) * (3 + m * 1.1))) / sr), f = (tau * Math.min(steel[m] * glide, sr * 0.45)) / sr; c1[m] = 2 * r * Math.cos(f); c2[m] = -r * r; g[m] = Math.sqrt(1 - r) * [0.8, 1, 1, 0.9, 0.7, 0.5, 0.35][m]; }
    }
    if (i >= next) { grip = 0.25 + rnd(); next = i + sr / (190 + 160 * rnd()); }                                              // the claw sticks and slips: that is the rasp in the scream
    slip += (grip - slip) * 0.02; const rub = w * slip * Math.min(t / 0.002, 1) * (t < 0.050 ? 0.85 + 0.15 * k : Math.exp(-(t - 0.050) / 0.016));
    let blade = 0; for (let m = 0; m < n; m++) { const v = rub * g[m] + c1[m] * y1[m] + c2[m] * y2[m]; y2[m] = y1[m]; y1[m] = v; blade += m % 2 ? -v : v; }
    const grain = t > 0.02 && rnd() < (1300 * Math.exp(-(t - 0.02) / 0.06) + (t < 0.35 ? 25 : 0)) / sr ? (rnd() < 0.5 ? -1 : 1) * (0.4 + rnd()) : 0, rip = (t1.run(grain) + t2.run(grain) + t3.run(grain)) * Math.exp(-t / 0.07);
    const x = blade * 1.5 + air.run(w) * Math.min(t / 0.003, 1) * Math.exp(-Math.max(t - 0.045, 0) / 0.022) * 0.55 + rip * 1.1 + w * Math.exp(-t / 0.0007) * 1.1; hp = 0.80 * (hp + x - px); px = x; out[i] = hp * Math.min((N - i) / (0.1 * sr), 1);
  } return i >= N; } };
}

/** Builds the whole instrument on any audio context, so it can also be rendered offline and measured. */
export function createSoundscape(ctx: BaseAudioContext) {
  const sr = ctx.sampleRate, now = () => ctx.currentTime, rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const gain = (v: number, to?: AudioNode) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filter = (type: BiquadFilterType, f: number, q: number, to?: AudioNode) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };
  const osc = (type: OscillatorType, f: number, to: AudioNode) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); return o; };

  // --- the desk: everything -> eyelid (a low-pass that closes) -> glue -> master -> limiter
  const limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -4; limiter.knee.value = 2; limiter.ratio.value = 20; limiter.attack.value = 0.002; limiter.release.value = 0.14; limiter.connect(ctx.destination);
  const master = gain(0, limiter), glue = ctx.createDynamicsCompressor(); glue.threshold.value = -20; glue.ratio.value = 2.4; glue.attack.value = 0.02; glue.release.value = 0.3; glue.connect(master);
  const eyelid = filter("lowpass", 19000, 0.4, glue), dry = gain(1, eyelid), BED = 0.15, bed = gain(BED, eyelid);   // the bed is felt more than heard
  const room = ctx.createConvolver(), roomIn = gain(1, room); room.connect(gain(0.95, eyelid));
  { // a large dark room: early reflections, then a tail that loses its highs
    const len = Math.floor(sr * 3.4), ir = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lp = 0;
      for (let i = 0; i < len; i++) { const t = i / sr, k = Math.exp(-t * 5.2) * 0.55 + 0.03; lp += ((Math.random() * 2 - 1) - lp) * k; d[i] = lp * Math.exp(-t * 1.75) * Math.min(1, t / 0.012) * (1 - i / len) ** 1.4; }
      for (let k = 0; k < 9; k++) { const i = Math.floor(sr * (0.011 + 0.0085 * k * (1 + 0.3 * Math.random()))); d[i] += (k % 2 ? -1 : 1) * 0.55 * 0.8 ** k; }
    }
    room.buffer = ir;
  }
  { // small speakers cannot play a 46 Hz heart: its harmonics make the ear hear it anyway
    const curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 7 + 0.35) - Math.tanh(0.35); }
    const deep = filter("lowpass", 190, 0.6), drive = ctx.createWaveShaper(); drive.curve = curve; dry.connect(deep); deep.connect(drive); drive.connect(filter("highpass", 125, 0.7, filter("lowpass", 1100, 0.5, gain(0.20, eyelid))));
  }
  const noise = ctx.createBuffer(1, sr * 2, sr); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  // seven fixed places from left to right: grains use them instead of creating a panner each time
  const place = Array.from({ length: 7 }, (_, i) => { const p = ctx.createStereoPanner(); p.pan.value = (i - 3) * 0.3; p.connect(gain(1.75, dry)); const s = gain(0.42, roomIn); p.connect(s); return p; });
  const seat = (pan: number) => place[Math.round(clamp(pan, -1, 1) * 3) + 3];
  /** A place for one sound: how much of it is close, how much is in the room. */
  const out = (level: number, pan = 0, wet = 0.3) => { const g = gain(level), p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); p.connect(dry); p.connect(gain(wet, roomIn)); return g; };
  /** Attack then exponential fall. */
  const env = (g: AudioParam, t: number, peak: number, attack: number, fall: number) => { g.setValueAtTime(0.0001, t); g.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack); g.exponentialRampToValueAtTime(0.0001, t + attack + fall); };
  const tone = (type: OscillatorType, f0: number, f1: number, t: number, peak: number, attack: number, fall: number, to: AudioNode) => { const g = gain(0, to), o = osc(type, f0, g); o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + attack + fall * 0.55); env(g.gain, t, peak, attack, fall); o.start(t); o.stop(t + attack + fall + 0.05); };
  const hiss = (type: BiquadFilterType, f0: number, f1: number, q: number, t: number, peak: number, attack: number, fall: number, to: AudioNode) => { const g = gain(0, to), f = filter(type, f0, q, g), s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(f); f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + attack + fall * 0.7); env(g.gain, t, peak, attack, fall); s.start(t, Math.random()); s.stop(t + attack + fall + 0.05); };
  /** Struck metal: partials of a free bar, not of a string. That is what makes it metal. */
  const metal = (f: number, t: number, peak: number, length: number, to: AudioNode) => [[1, 1, 1], [2.756, 0.5, 0.62], [5.404, 0.26, 0.36], [8.933, 0.12, 0.2]].forEach(([r, a, l]) => f * r < 15000 && tone("sine", f * r * rnd(0.998, 1.002), f * r, t, peak * a, 0.002, length * l, to));

  // --- six dry scales, recorded once: a burst, two small resonances, a knock
  const clicks = Array.from({ length: 6 }, (_, k) => {
    const b = ctx.createBuffer(1, Math.floor(sr * 0.06), sr), d = b.getChannelData(0), f1 = 1750 + k * 310, f2 = f1 * 1.62, f3 = 300 + k * 34;
    for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 900) * 0.7 + Math.sin(6.2832 * f1 * t) * Math.exp(-t * 260) * 0.36 + Math.sin(6.2832 * f2 * t) * Math.exp(-t * 420) * 0.2 + Math.sin(6.2832 * f3 * t) * Math.exp(-t * 130) * 0.42; }
    return b;
  });
  const click = (t: number, level: number, rate: number, pan: number) => { const s = ctx.createBufferSource(), g = gain(level, seat(pan)); s.buffer = clicks[Math.floor(Math.random() * 6)]; s.playbackRate.value = rate; s.connect(g); s.start(t); };

  /** A silent oscillator still costs battery, so an instrument is only plugged in while someone plays it. */
  const plug = (from: AudioNode, ...to: AudioNode[]) => {
    let inUse = false, timer = 0;
    return (use: boolean) => { clearTimeout(timer); if (use && !inUse) { inUse = true; to.forEach((n) => from.connect(n)); } else if (!use && inUse && "close" in ctx) timer = window.setTimeout(() => { inUse = false; from.disconnect(); }, 6000); };
  };
  /** Two big moments never overlap: the first one keeps the stage for a while, the second one stays silent. */
  let stage = 0; const big = (seconds: number) => { if (now() < stage) return false; stage = now() + seconds; return true; };
  const last: Record<string, number> = {}, often = (name: string, seconds: number) => { if (now() - (last[name] ?? -9) < seconds) return true; last[name] = now(); return false; };

  // --- the bed: a fifth in the ground, air, and a very slow breath. It never stops, so the site is never empty.
  const ground = gain(0.17, bed), low = filter("lowpass", 170, 0.5, ground);
  [[1, 1, 0.071], [1.4983, 0.5, 0.053], [2.003, 0.24, 0.097]].forEach(([r, a, lfo]) => { const g = gain(a, low); osc("sine", ROOT * r, g).start(); const m = gain(a * 0.35, g.gain as unknown as AudioNode); osc("sine", lfo, m).start(); });
  const breath = gain(0.012, bed), throat = filter("bandpass", 420, 0.7, breath); { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(throat); s.start(); const m = gain(0.011, breath.gain as unknown as AudioNode), v = gain(230, throat.frequency as unknown as AudioNode), l = osc("sine", 0.115, m); l.connect(v); l.start(); }
  const colour: Record<World, GainNode> = { night: gain(0), gold: gain(0), ember: gain(0), volt: gain(0) }, use = { night: plug(colour.night, bed), gold: plug(colour.gold, bed), ember: plug(colour.ember, bed), volt: plug(colour.volt, bed) };
  const pad = (w: World, type: OscillatorType, cut: number, notes: number[], level: number) => { const f = filter("lowpass", cut, 0.6, colour[w]); notes.forEach((n, i) => { const p = ctx.createStereoPanner(); p.pan.value = ((i / Math.max(1, notes.length - 1)) * 2 - 1) * 0.7; p.connect(f); for (const d of [-4, 5]) { const o = osc(type, note(n), gain(level, p)); o.detune.value = d + i; o.start(); } }); return f; };
  pad("gold", "triangle", 520, [15, 22, 26], 0.030);                      // A, E, G sharp: warm, unresolved
  pad("volt", "triangle", 1500, [24, 31, 38], 0.016);                     // open fifths: cold, wide
  { const f = pad("ember", "sawtooth", 210, [12, 13, 19], 0.034), g = gain(70, f.frequency as unknown as AudioNode); osc("sine", 6.3, g).start(); }  // a semitone rubbing, and a growl

  // --- three instruments that follow the scroll. Always there, silent until used.
  const pull = gain(0), usePull = plug(pull, dry, gain(0.5, roomIn));
  const pullAir = filter("bandpass", 300, 1.1, gain(0.5, pull)), pullSaw = filter("lowpass", 180, 2.2, gain(0.42, pull)), shake = gain(0, pull.gain as unknown as AudioNode), shaker = osc("sine", 4, shake);
  { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(pullAir); s.start(); for (const n of [12, 13, 24.12]) osc("sawtooth", note(n), pullSaw).start(); shaker.start(); }
  // --- the fall inside the eye: a sleeping city, a rain of gold, a storm. And the thread, which hums the line it is drawing.
  const loop = (to: AudioNode) => { const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true; n.connect(to); n.start(0, Math.random()); };
  const city = gain(0), useCity = plug(city, dry, gain(0.45, roomIn)); { const f = filter("lowpass", 430, 0.7, city); [12, 19, 24.05, 31].forEach((n, i) => osc("triangle", note(n), gain([0.24, 0.15, 0.10, 0.05][i], f)).start()); const air = filter("bandpass", 640, 0.8, gain(0.13, city)); loop(air); osc("sine", 0.31, gain(420, air.frequency as unknown as AudioNode)).start(); }
  const pour = gain(0), usePour = plug(pour, dry, gain(0.5, roomIn)); { loop(filter("bandpass", 4300, 0.8, gain(0.075, pour))); loop(filter("bandpass", 190, 0.7, gain(0.16, pour))); const f = filter("lowpass", 700, 0.6, pour); [12, 22, 27].forEach((n, i) => osc("triangle", note(n), gain(0.10 - i * 0.02, f)).start()); }
  const storm = gain(0), useStorm = plug(storm, dry, gain(0.3, roomIn)); { loop(filter("lowpass", 120, 0.7, gain(1.5, storm))); loop(filter("bandpass", 520, 0.6, gain(0.10, storm))); const f = filter("lowpass", 210, 1.2, gain(0.30, storm)); [0, 1.02, 12.9].forEach((n) => osc("sawtooth", note(n), f).start()); osc("sine", 0.7, gain(90, f.frequency as unknown as AudioNode)).start(); }
  const silk = gain(0), useSilk = plug(silk, dry, gain(0.9, roomIn)), silkP = ctx.createStereoPanner(); silkP.connect(silk);
  const silkA = osc("sine", 370, gain(0.55, silkP)), silkB = osc("triangle", 740, gain(0.09, silkP)), silkN = filter("bandpass", 1480, 12, gain(1.4, silkP)); silkA.start(); silkB.start(); loop(silkN); osc("sine", 5.1, gain(3, silkA.frequency as unknown as AudioNode)).start();
  /** A beast that has just been fed: breath cut twenty-four times a second. */
  const purr = (t: number, level: number, f: number, seconds: number, to: AudioNode) => {
    const g = gain(0, to), am = gain(0.5, g), lp = filter("lowpass", 430, 0.8, am), beatO = osc("sawtooth", 24, gain(0.5, am.gain as unknown as AudioNode)), body = osc("sawtooth", f, gain(0.35, lp)), n = ctx.createBufferSource(); n.buffer = noise; n.loop = true; n.connect(lp);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(level, t + seconds * 0.38); g.gain.linearRampToValueAtTime(0.0001, t + seconds); beatO.frequency.setValueAtTime(21, t); beatO.frequency.linearRampToValueAtTime(26, t + seconds * 0.5); beatO.frequency.linearRampToValueAtTime(19, t + seconds);
    beatO.start(t); body.start(t); n.start(t); [beatO, body, n].forEach((x) => x.stop(t + seconds + 0.05));
  };
  const wind = gain(0), useWind = plug(wind, dry), windF = filter("bandpass", 260, 0.8, wind); { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(windF); s.start(0, 0.7); }
  const FROM = [103.8, 123.5, 146.8, 164.8, 196, 220, 261.6, 293.7, 329.6, 392, 440], TO = [0, 12, 12, 19, 24, 24, 31, 31, 36, 36, 43].map(note);
  const choir = gain(0), useChoir = plug(choir, dry, gain(0.55, roomIn)), choirF = filter("lowpass", 320, 0.8, choir);
  const voices = FROM.map((f, i) => { const p = ctx.createStereoPanner(); p.pan.value = (i / 5 - 1) * 0.92; p.connect(choirF); const g = gain(i < 3 ? 0.12 : 0.075, p), a = osc("sawtooth", f, g), b = osc("triangle", f, g), m = gain(f * 0.016); a.detune.value = -5; b.detune.value = 6; m.connect(a.frequency); m.connect(b.frequency); osc("sine", 0.13 + i * 0.037, m).start(); a.start(); b.start(); return { a, b, m, p, f, side: (i / 5 - 1) * 0.92 }; });

  // three throats, one beast: the main one, a heavier one that gurgles on the left, the cry on the right. Made little by little, in the background.
  const half = Math.max(22050, sr / 2), parts = [throatOf(half, 0.58, ROAR, 77), throatOf(half, 0.40, { ...ROAR, note: by(ROAR.note, 0.5), growl: by(ROAR.growl, 0.8), loose: by(ROAR.loose, 1.3) }, 4021), throatOf(half, 0.76, CRY, 90017), clawOf(sr)];
  let voice: { roar: AudioBuffer; claw: AudioBuffer } | null = null, lastA = -1, roaring: { g: GainNode[]; end: number } | null = null, struck = -9;
  const silence = (seconds: number) => { if (roaring && now() < roaring.end) for (const g of roaring.g) { g.gain.cancelScheduledValues(now()); g.gain.setTargetAtTime(0, now(), seconds / 3); } roaring = null; };
  const forge = (count: number) => {
    if (voice) return voice; if (!parts.every((v) => v.run(count)) && count < 1e9) return null;
    const [a, b, c, e] = parts.map((v) => v.out), n = a.length, roar = ctx.createBuffer(2, n, half), L = roar.getChannelData(0), R = roar.getChannelData(1), claw = ctx.createBuffer(1, e.length, sr), C = claw.getChannelData(0), d1 = Math.round(0.016 * half), d2 = Math.round(0.007 * half);
    let top = 0, edge = 0;
    for (let i = 0; i < n; i++) { const m = 0.60 * a[i], l = i < d1 ? 0 : b[i - d1], h = i < d2 ? 0 : c[i - d2] || 0; L[i] = m + 0.44 * l + 0.18 * h; R[i] = m + 0.24 * l + 0.33 * h; top = Math.max(top, Math.abs(L[i]), Math.abs(R[i])); }
    for (let i = 0; i < n; i++) { L[i] /= top; R[i] /= top; }
    for (let i = 0; i < e.length; i++) edge = Math.max(edge, Math.abs(e[i])); for (let i = 0; i < e.length; i++) C[i] = e[i] / edge;
    return (voice = { roar, claw });
  };
  const work = () => { if (!forge(2400)) window.setTimeout(work, 40); }; if ("close" in ctx) window.setTimeout(work, 4000);           // ready long before anyone reaches the eye, half a millisecond at a time
  const from = (buffer: AudioBuffer, rate: number, to: AudioNode) => { const n = ctx.createBufferSource(); n.buffer = buffer; n.playbackRate.value = rate; n.connect(to); return n; };

  const duck = (depth: number, back: number) => { const t = now(); bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(BED * depth, t, 0.02); bed.gain.setTargetAtTime(BED, t + 0.25, back); };
  let merged = false; const between = (a: number, b: number, v: number) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };

  const cue = {
    master(v: number, seconds = 1.2) { const t = now(); master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(v, t + seconds); },
    /** Which beast is near: changes the colour of the bed in about three seconds. */
    world(w: World) { const t = now(); (Object.keys(colour) as World[]).forEach((k) => { use[k](k === w); colour[k].gain.setTargetAtTime(k === w ? 1 : 0, t, 0.9); }); },
    /** The eyelid of the mix: 1 = eyes closed, everything is heard through the skin. */
    muffle(v: number, seconds = 0.25) { eyelid.frequency.setTargetAtTime(19000 * (260 / 19000) ** clamp(v), now(), seconds / 3); },
    /** "It waits.": the bed leaves, only the heart stays. */
    hush(on: boolean) { bed.gain.cancelScheduledValues(now()); bed.gain.setTargetAtTime(BED * (on ? 0.06 : 1), now(), on ? 0.09 : 0.7); },
    /** Air passing by. `v` is the speed of the scroll, 0 to 1. */
    wind(v: number) { const t = now(); useWind(v > 0.01); wind.gain.setTargetAtTime(clamp(v) ** 1.5 * 0.075, t, 0.12); windF.frequency.setTargetAtTime(220 + 900 * clamp(v), t, 0.12); },
    heartbeat(level: number) { const t = now() + 0.02, k = clamp(level / 6), o = out(0.5 + 0.22 * k, 0, 0.12); [[0, 1], [0.21 - 0.05 * k, 0.62]].forEach(([d, a]) => { tone("sine", 62 + 10 * k, 35, t + d, 0.95 * a, 0.012, 0.22, o); hiss("lowpass", 150, 80, 0.5, t + d, 0.22 * a, 0.006, 0.07, o); }); },

    /** An eyelid. `size` 1 is the giant eye, 0.35 a scale. */
    lid(opening: boolean, size = 1, pan = 0) {
      const t = now(), long = 0.30 + 0.24 * size, o = out(0.95 * (0.45 + 0.55 * size), pan, 0.4);
      hiss("bandpass", opening ? 420 : 1500, opening ? 1700 : 330, 1.1, t, 0.30, long * 0.55, long * 0.6, o); hiss("lowpass", 220, 120, 0.6, t, 0.34 * size, long * 0.4, long * 0.7, o);
      tone("sine", opening ? 48 : 76, opening ? 74 : 42, t, 0.30 * size, long * 0.45, long, o);
      const c = Math.round(5 + 9 * size); for (let i = 0; i < c; i++) click(t + (i / c) ** (opening ? 0.8 : 1.25) * long, rnd(0.03, 0.09) * (0.5 + size * 0.5), rnd(0.55, 1.05) / (0.7 + 0.5 * size), pan + rnd(-0.35, 0.35) * size);
      if (!opening) { tone("sine", 54, 36, t + long * 0.92, 0.75 * size, 0.008, 0.34, o); hiss("lowpass", 320, 90, 0.7, t + long * 0.92, 0.30 * size, 0.004, 0.09, o); }
    },
    /** The big hit: "Then it strikes." */
    strike(power = 1) {
      if (!big(1.1)) return; const t = now(), o = out(0.9 * power, 0, 0.42); duck(0.25, 0.7);
      tone("sine", 88, 34, t, 0.95, 0.004, 1.25, o); tone("triangle", 176, 46, t, 0.30, 0.002, 0.22, o); hiss("lowpass", 2600, 160, 0.6, t, 0.42, 0.002, 0.26, o); hiss("bandpass", 2400, 700, 0.8, t, 0.07, 0.004, 1.1, o); metal(note(24), t, 0.085, 2.4, o);
    },

    scales: {
      /** Hundreds of scales falling into place, from one side to the other. `count` sets how many are heard. */
      settle(direction = 1, count = 120) {
        if (!big(1.5)) return; const t = now(), long = 1.55, o = out(0.85, 0, 0.4);
        for (let i = 0; i < count; i++) { const k = i / count, at = (k ** 0.72) * long; click(t + at + rnd(0, 0.03), rnd(0.09, 0.27) * Math.sin(Math.PI * clamp(0.12 + k * 0.88)) ** 0.6, rnd(0.62, 1.5) * (1.12 - 0.25 * k), direction * (k * 2 - 1) + rnd(-0.3, 0.3)); }
        hiss("bandpass", 900, 2300, 0.7, t, 0.10, long * 0.62, long * 0.45, o); tone("sine", 64, 38, t + long * 0.94, 0.95, 0.008, 0.55, o); hiss("lowpass", 380, 90, 0.6, t + long * 0.94, 0.30, 0.004, 0.12, o); metal(note(48), t + long * 0.96, 0.032, 1.9, o);
      },
      /** The line of light reading the list: call it for each row it enters. */
      read(row: number, pan = 0) { if (often("read", 0.06)) return; const t = now(); for (let i = 0; i < 4; i++) click(t + i * 0.022, rnd(0.02, 0.045), 1.15 + row * 0.022 + i * 0.03, pan + i * 0.12 - 0.2); },
      /** One of them opens: it found a market it remembers. */
      match(pan = 0) { const t = now(), o = out(1.9, pan, 0.8); cue.lid(true, 0.35, pan); metal(note(48), t + 0.10, 0.075, 2.1, o); metal(note(55), t + 0.19, 0.045, 1.7, o); },
      /** The others go dark. */
      sink(count = 80) { if (!big(1)) return; const t = now(), o = out(0.8, 0, 0.45); for (let i = 0; i < count; i++) { const k = i / count; click(t + k ** 1.3 * 1.25, rnd(0.05, 0.15) * (1 - k * 0.5), rnd(0.9, 1.3) * (1 - 0.55 * k), rnd(-1, 1)); } hiss("lowpass", 2600, 190, 0.7, t, 0.13, 0.12, 1.25, o); tone("sine", 74, 33, t + 0.25, 0.50, 0.25, 1.1, o); },
    },

    /** A candle closes. Rising ones climb the scale of the site, falling ones are dry wood. `height` 0 to 1. */
    candle(up: boolean, height = 0.5, pan = 0) {
      if (often("candle", 0.045) || now() < stage) return; const t = now(), o = out(0.95, pan * 0.8, 0.5);
      if (up) { const f = note(SCALE[Math.round(clamp(height) * (SCALE.length - 1))]); tone("triangle", f, f, t, 0.10, 0.004, 0.34, o); tone("sine", f * 2, f * 2, t, 0.045, 0.002, 0.16, o); click(t, 0.09, 1.2, pan); }
      else { tone("sine", 150, 92, t, 0.26, 0.003, 0.13, o); click(t, 0.12, 0.6, pan); }
    },
    /** The pull before the target: 0 = nothing, 1 = unbearable. Follows the scroll. */
    tension(v: number) { const t = now(), k = clamp(v); usePull(k > 0.001); pull.gain.setTargetAtTime(k ** 1.7 * 0.17, t, 0.07); shake.gain.setTargetAtTime(k ** 2.2 * 0.055, t, 0.07); shaker.frequency.setTargetAtTime(4 + 11 * k, t, 0.1); pullAir.frequency.setTargetAtTime(320 * 8.5 ** k, t, 0.07); pullSaw.frequency.setTargetAtTime(170 * 9 ** k, t, 0.07); },
    /** Target touched. The pull stops dead, a breath of silence, then the only major chord of the site. */
    taken() {
      const t = now(); usePull(false); pull.gain.cancelScheduledValues(t); pull.gain.setTargetAtTime(0, t, 0.008); shake.gain.setTargetAtTime(0, t, 0.008); if (!big(2.4)) return; duck(0.02, 1.4);
      const hit = t + 0.11, o = out(0.95, 0, 0.5);
      tone("sine", 92.5, 34.6, hit, 0.95, 0.004, 1.5, o); hiss("lowpass", 3200, 170, 0.6, hit, 0.36, 0.002, 0.24, o); metal(note(24), hit, 0.10, 2.8, o);
      const f = filter("lowpass", 420, 0.9, o); f.frequency.setValueAtTime(420, hit); f.frequency.exponentialRampToValueAtTime(3400, hit + 0.32); f.frequency.exponentialRampToValueAtTime(520, hit + 3.2);
      [12, 19, 28, 31, 36, 40].forEach((n, i) => { for (const d of [-6, 6]) { const g = gain(0, f), v = osc("sawtooth", note(n), g); v.detune.value = d + i; env(g.gain, hit + i * 0.018, 0.075 - i * 0.006, 0.03, 3.3); v.start(hit); v.stop(hit + 3.7); } });
      [48, 52, 55, 60, 52, 55, 60, 64, 55, 60, 64, 67].forEach((n, i) => { const at = hit + 0.16 + i * 0.062; metal(note(n), at, 0.021 * (1 - i * 0.04), 0.9, seat(Math.sin(i * 2.4))); });
    },

    /** Eleven markets, eleven voices. Follows the scroll: 0 = silence, then each one on its own, 1 = one single chord, and the hit is played by itself. */
    converge(p: number) {
      const t = now(), k = clamp(p); useChoir(k > 0.001); if (k >= 1) { if (!merged) cue.merge(); return; } merged = false;
      const e = k * k * (3 - 2 * k), on = clamp(k * 8) * (0.30 + 0.70 * e);
      choir.gain.setTargetAtTime(on * 0.52, t, 0.12); choirF.frequency.setTargetAtTime(320 * 6.2 ** e, t, 0.1);
      voices.forEach((v, i) => { const f = v.f * (TO[i] / v.f) ** e; for (const o of [v.a, v.b]) o.frequency.setTargetAtTime(f, t, 0.09); v.m.gain.setTargetAtTime(f * 0.016 * (1 - e), t, 0.1); v.p.pan.setTargetAtTime(v.side * (1 - 0.75 * e), t, 0.1); });
    },
    /** They become one line. Called by converge(1). */
    merge() { const t = now(); merged = true; useChoir(true); voices.forEach((v, i) => { for (const o of [v.a, v.b]) o.frequency.setTargetAtTime(TO[i], t, 0.03); v.m.gain.setTargetAtTime(0, t, 0.03); v.p.pan.setTargetAtTime(v.side * 0.25, t, 0.1); }); cue.strike(0.8); choir.gain.cancelScheduledValues(t); choir.gain.setTargetAtTime(0.74, t, 0.03); choir.gain.setTargetAtTime(0.13, t + 0.5, 0.95); choirF.frequency.cancelScheduledValues(t); choirF.frequency.setTargetAtTime(5200, t, 0.05); choirF.frequency.setTargetAtTime(620, t + 0.45, 0.8); },

    /** Inside the eye. `a` from -1 to 5: below 0 the city heard from outside, 0 to 1 the city that never sleeps for it, 1 to 2 the rain of gold, 2 to 3 the crash, then silence. Call it on every frame. */
    descent(a: number) {
      forge(1800); if (a < 3.9) silence(0.5);                                                                            // scrolled back before the strike
      if (lastA >= 4 && lastA < 4.5 && a >= 4.5 && a < 5 && voice && !often("settle", 2)) {                              // the claws become three narrowed eyes: a low growl from each, once the roar has sunk
        const v = voice, t0 = Math.max(now(), struck + 2.7); [[-0.75, 1.05], [0, 0.90], [0.75, 1.25]].forEach(([p, rate], i) => { const at = t0 + i * 0.16, g = gain(0, out(1, p, 0.4)); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.20, at + 0.3); g.gain.setTargetAtTime(0, at + 0.8, 0.22); from(v.roar, rate, g).start(at, 2.75); if (roaring) { roaring.g.push(g); roaring.end = at + 3; } });
      } lastA = a;
      const t = now(), w1 = (0.35 * between(-0.6, 0, a) + 0.65 * between(0.02, 0.3, a)) * (1 - between(0.86, 1.2, a)), w2 = between(0.84, 1.2, a) * (1 - between(1.86, 2.1, a)), w3 = between(1.86, 2.2, a) * (1 - between(2.84, 2.96, a)), cut = a > 2.8 ? 0.03 : 0.16;
      useCity(w1 > 0.001); usePour(w2 > 0.001); useStorm(w3 > 0.001); city.gain.setTargetAtTime(w1 * 0.14, t, cut); pour.gain.setTargetAtTime(w2 * 0.26, t, cut); storm.gain.setTargetAtTime(w3 * 0.30, t, cut);
      if (w1 > 0.2 && !often("pane", rnd(0.07, 0.19))) click(t, rnd(0.03, 0.085) * w1, rnd(1.2, 1.9), rnd(-1, 1));                                          // windows that go out
      if (w2 > 0.15 && !often("ingot", rnd(0.04, 0.12))) metal(note(SCALE[Math.floor(Math.random() * 11)] + (Math.random() < 0.5 ? 12 : 24)), t, rnd(0.004, 0.017) * w2, rnd(0.35, 1.0), seat(rnd(-1, 1)));
      if (w3 > 0.2 && !often("debris", rnd(0.22, 0.6))) { const p = rnd(-1, 1), f = rnd(500, 1500); hiss("bandpass", f, f * 0.35, 1.2, t, rnd(0.05, 0.13) * w3, 0.16, 0.45, out(1, p, 0.3)); }
    },
    /** Lightning. `pan` from -1 to 1. */
    thunder(pan = 0) { if (often("thunder", 1)) return; const t = now(), o = out(0.75, pan * 0.7, 0.6); hiss("bandpass", 2600, 320, 0.6, t, 0.30, 0.004, 0.16, o); hiss("lowpass", 900, 70, 0.6, t + 0.03, 0.55, 0.03, 1.9, o); tone("sine", 66, 28, t + 0.02, 0.60, 0.03, 1.5, o); hiss("lowpass", 260, 60, 0.7, t + 0.34, 0.34, 0.12, 1.6, o); },
    /** The attack. Three claws, high and sharp, from left to right; under them it growls, then the jaws open on a long, deep roar that comes back from the walls. */
    claws() {
      if (often("claws", 1.2)) return; silence(0.2); const clock = performance.now(), asked = now(), v = forge(1e9)!, t = (struck = Math.max(now(), asked + (performance.now() - clock) / 1000)), g = gain(0.37), low = gain(0, g), o = osc("sine", 40, low); stage = t + 1.2; duck(0.2, 1.8); roaring = { g: [g], end: t + 5 };
      g.connect(dry); g.connect(gain(0.40, roomIn)); from(v.roar, 1, g).start(t);
      const rasp = ctx.createWaveShaper(), high = filter("highpass", 330, 0.7, filter("lowpass", 2400, 0.6, gain(0.19, dry))); rasp.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 7)); g.connect(rasp); rasp.connect(high);   // the same roar, torn: that is what a phone lets you hear of it
      [[0.24, 0.20, 1500, -0.7], [0.43, 0.14, 900, 0.7]].forEach(([wait, level, cut, side]) => { const d = ctx.createDelay(1), p = ctx.createStereoPanner(); d.delayTime.value = wait; p.pan.value = side; p.connect(dry); g.connect(d); d.connect(filter("lowpass", cut, 0.5, gain(level, p))); });
      [[0, 38], [0.6, 50], [1.5, 47], [2.4, 40], [4, 32]].forEach(([at, f]) => o.frequency.linearRampToValueAtTime(f, t + at)); [[0, 0], [0.6, 0.34], [1.6, 0.34], [2.6, 0.16], [4, 0]].forEach(([at, l]) => low.gain.linearRampToValueAtTime(l, t + at)); o.start(t); o.stop(t + 4.1);   // what the chest feels
      [-0.85, 0, 0.85].forEach((p, i) => from(v.claw, [1, 1.12, 0.92][i], out(0.74 + i * 0.10, p, 0.30)).start(t + i * 0.085));
      const body = out(0.8, 0, 0.3); tone("sine", 70, 28, t + 0.18, 0.50, 0.008, 0.9, body); hiss("lowpass", 700, 80, 0.7, t + 0.18, 0.18, 0.004, 0.22, body);
    },
    /** The line that draws itself. `speed` 0 (still) to 1, `x` where its tip is, -1 to 1: the line hums its own chart. Call it on every frame while the section is on screen. */
    thread(speed: number, x = 0) {
      const t = now(), v = clamp(speed), f = note(SCALE[1 + Math.round(clamp(x * 0.5 + 0.5) * 7)] - 5); useSilk(v > 0.004); silk.gain.setTargetAtTime(v ** 0.6 * 0.062, t, v > 0.004 ? 0.07 : 0.2);
      silkA.frequency.setTargetAtTime(f, t, 0.055); silkB.frequency.setTargetAtTime(f * 2, t, 0.055); silkN.frequency.setTargetAtTime(f * 4, t, 0.07); silkP.pan.setTargetAtTime(clamp(x, -1, 1) * 0.6, t, 0.08);
    },
    /** The line reaches a date or a step. Each one has its own small event, always quieter than a voice. */
    knot(kind: "idea" | "pulse" | "gold" | "ember" | "volt" | "crown" | "replay" | "play" | "live" | "time", pan = 0) {
      if (often("knot", 0.12)) return; const t = now(), o = out(0.62, pan * 0.7, 0.75), pluck = (n: number, at = 0, a = 0.11, l = 0.6) => { tone("triangle", note(n), note(n), t + at, a, 0.006, l, o); tone("sine", note(n + 12), note(n + 12), t + at, a * 0.35, 0.004, l * 0.6, o); };
      click(t, 0.10, 0.9, pan);
      if (kind === "idea") { pluck(41); pluck(39, 0.13, 0.08); pluck(34, 0.28, 0.06, 0.9); }                                                               // it did not work, and that is fine
      if (kind === "pulse") { [0, 0.24, 1.0, 1.24].forEach((d, i) => tone("sine", 66, 40, t + d, i % 2 ? 0.30 : 0.44, 0.012, 0.2, o)); pluck(36, 0, 0.07, 1.1); }     // a first heartbeat on a live account
      if (kind === "gold") { purr(t + 0.06, 0.30, 46, 1.1, o); metal(note(48), t, 0.050, 1.8, o); metal(note(55), t + 0.10, 0.028, 1.5, o); }
      if (kind === "ember") { purr(t + 0.06, 0.36, 35, 1.25, o); tone("sine", 84, 40, t, 0.42, 0.005, 0.32, o); for (let i = 0; i < 9; i++) click(t + 0.05 + Math.random() * 0.5, rnd(0.03, 0.08), rnd(1.3, 2.2), pan + rnd(-0.3, 0.3)); }
      if (kind === "volt") { purr(t + 0.42, 0.24, 58, 1.0, o); for (let i = 0; i < 11; i++) pluck(SCALE[i] - 5, i * 0.042, 0.055, 0.45); }                       // eleven markets
      if (kind === "crown") { purr(t + 0.10, 0.34, 46, 1.4, o); metal(note(48), t, 0.055, 2.2, o); metal(note(55), t + 0.09, 0.036, 2.0, o); metal(note(60), t + 0.18, 0.026, 1.8, o); }
      if (kind === "replay") for (let i = 0; i < 13; i++) click(t + 0.42 * (i / 13) ** 0.7, 0.05 + 0.05 * (i / 13), 0.8 + i * 0.075, pan - 0.3 + i * 0.05);           // past prices, played fast
      if (kind === "play") { pluck(43, 0, 0.10, 0.4); pluck(48, 0.12, 0.09, 0.5); pluck(43, 0.24, 0.06, 0.4); }
      if (kind === "live") { tone("sine", 62, 36, t, 0.55, 0.012, 0.24, o); tone("sine", 60, 36, t + 0.23, 0.34, 0.012, 0.2, o); pluck(31, 0, 0.12, 1.4); }
      if (kind === "time") { [0, 0.55, 1.1].forEach((d, i) => click(t + d, 0.15 - i * 0.03, i % 2 ? 0.62 : 0.74, pan)); [24, 31, 38, 43].forEach((n, i) => pluck(n, 0.05 + i * 0.05, 0.085, 2.4)); }
    },

    /** The account touches its limit: the eye shuts and the whole site is heard from behind the lid. */
    limit() { if (!big(2)) return; const t = now(); cue.lid(false, 1.35); const o = out(0.9, 0, 0.5); tone("sine", 60, 29, t + 0.40, 0.95, 0.006, 1.5, o); hiss("lowpass", 700, 70, 0.8, t + 0.40, 0.36, 0.003, 0.30, o); duck(0.12, 1.3); eyelid.frequency.cancelScheduledValues(t); eyelid.frequency.setTargetAtTime(300, t + 0.42, 0.05); eyelid.frequency.setTargetAtTime(19000, t + 2.4, 0.9); },
    /** A month rises: higher is higher. A losing month is one soft, low note, nothing more. */
    bar(height: number, up: boolean, pan = 0) { const t = now(), o = out(0.62, pan * 0.7, 0.5); if (up) { const f = note(SCALE[Math.round(clamp(height) * (SCALE.length - 1))]); tone("triangle", f, f, t, 0.15, 0.012, 0.7, o); tone("sine", f * 2.001, f * 2, t, 0.05, 0.01, 0.4, o); } else tone("sine", note(24), note(22), t, 0.12, 0.02, 0.5, o); },
    /** Light sliding over the gold of a title. `speed` 0 to 1. */
    glint(pan = 0, speed = 0.5) { const t = now(); if (t < stage || often("glint", 0.11)) return; const f = note(SCALE[5 + Math.floor(Math.random() * 6)] + 24); metal(f, t, 0.010 + 0.016 * clamp(speed), 0.75, seat(pan)); },
    /** A button, a link, a strategy that opens. */
    tick(pan = 0) { const t = now(); click(t, 0.10, 0.95, pan); tone("sine", 210, 150, t, 0.05, 0.003, 0.06, seat(pan)); },
  };
  cue.world("night");
  return cue;
}

// --- the switch, shared by the whole site --------------------------------------------------------------------------
type Cues = ReturnType<typeof createSoundscape>;
let ctx: AudioContext | null = null, cues: Cues | null = null, on = false, heart: number | null = null, timer = 0;
const listeners = new Set<() => void>();
const pump = () => { if (!on || !cues || document.hidden) return; if (heart !== null) cues.heartbeat(heart); timer = window.setTimeout(pump, 60000 / (50 + 82 * clamp((heart ?? 0) / 6))); };
const wake = () => { if (!ctx || !cues) return; clearTimeout(timer); if (on && !document.hidden) { void ctx.resume(); cues.master(0.9); pump(); } else { cues.master(0, 0.3); timer = window.setTimeout(() => { if (!on || document.hidden) void ctx?.suspend(); }, 420); } };

export const sound = {
  isOn: () => on,
  subscribe(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; },
  /** Call it from a click or a tap: browsers refuse to start a sound on their own. */
  toggle(next = !on) {
    if (next && !ctx) {
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession; if (session) session.type = "playback";   // iPhone: heard even when the side switch is on silent
      ctx = new AudioContext({ latencyHint: "interactive" }); cues = createSoundscape(ctx); document.addEventListener("visibilitychange", wake);
    }
    on = next && !!cues; wake(); listeners.forEach((f) => f());
  },
  /** Plays something, or nothing at all when the sound is off: `sound.play((s) => s.taken())`. */
  play(f: (s: Cues) => void) { if (on && cues && !document.hidden) f(cues); },
  /** The heart, 0 calm to 6 racing, null to stop it. */
  heart(level: number | null) { const start = heart === null && level !== null; heart = level; if (start) { clearTimeout(timer); pump(); } },
};

// --- a line that sings while it moves --------------------------------------------------------------------------------
const lines = new Set<{ v: number; x: number }>();
/**
 * For a line drawn by the scroll. `progress` is how much of it is drawn, 0 to 1. `x` is where its tip is, -1 left to 1 right.
 * Call `frame` on every tick, with the seconds since the last one, and whether the line is on screen. Two lines on screen: the fastest has the voice.
 */
export function lineVoice(progress: () => number, x: () => number) {
  const me = { v: 0, x: 0 }; let last = progress(), v = 0; lines.add(me);
  return {
    frame(dt: number, seen: boolean) {
      const p = progress(); v += (clamp((Math.abs(p - last) / Math.max(dt, 0.008)) * 4) - v) * 0.25; last = p;
      const was = me.v; me.v = seen && v > 0.01 ? v : 0; me.x = x(); if (!me.v && !was) return;                       // still, and already silent
      let top = me; lines.forEach((l) => { if (l.v > top.v) top = l; }); if (top === me || !me.v) sound.play((s) => s.thread(top.v, top.x));
    },
    stop() { lines.delete(me); me.v = 0; sound.play((s) => s.thread(0)); },
  };
}
