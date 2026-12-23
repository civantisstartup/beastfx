/** The plain mutable object that GSAP tweens and the render loop reads every frame. */
export type EyeState = {
  /** Lids: 0 closed, .8 resting stare, 1 wide open. */
  open: number;
  /** 0 thin slit, 1 fully dilated. */
  pupil: number;
  /** Pupil shape: 0 slit, 1 candlestick. */
  candle: number;
  /** Camera: 0 outside, 1 inside the pupil. */
  dive: number;
  /** Strength of the market reflection on the cornea. */
  chart: number;
  /** 1 = rising candles glow, 0 = every candle goes dark. */
  lit: number;
  /** Light of the iris. */
  power: number;
  scale: number;
  /** Share of the canvas width the iris takes. 0 lets the eye choose its own size. */
  iris: number;
  /** Centre of the eye, -1 to 1 across the canvas. */
  cx: number;
  cy: number;
};

export const createEyeState = (over: Partial<EyeState> = {}): EyeState => ({
  open: 0.8,
  pupil: 0.12,
  candle: 0,
  dive: 0,
  chart: 1,
  lit: 1,
  power: 1,
  scale: 1,
  iris: 0,
  cx: 0,
  cy: 0,
  ...over,
});

/** Radius of the iris, when the eye runs from -1 to 1. The same number as RI in the shader. */
export const IRIS_RADIUS = 0.8;

export type EyePalette = "gold" | "ember" | "volt";

/** Four tones per iris, darkest first (brief, section 4a). */
export const PALETTES: Record<EyePalette, readonly [string, string, string, string]> = {
  gold: ["#190a02", "#97560f", "#f5b53a", "#ffedbd"],
  ember: ["#1c0302", "#96180a", "#ff4d1c", "#ffd0a6"],
  volt: ["#02071f", "#0f34b4", "#3f86ff", "#d6e8ff"],
};

const toLinear = (c: number) => Math.pow(c / 255, 2.2);

/** "#rrggbb" to linear RGB. */
export function hexToLinear(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [toLinear((n >> 16) & 255), toLinear((n >> 8) & 255), toLinear(n & 255)];
}

/** 12 floats: the four tones of a palette in linear light. */
export function paletteToLinear(p: EyePalette): number[] {
  return PALETTES[p].flatMap((h) => hexToLinear(h));
}
