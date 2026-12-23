/** How many pixels a canvas may draw: sharp on a phone, without burning it. */
export const PIXEL_BUDGET = { phone: 1.7e6, computer: 3.5e6 };
/** A frame slower than this is a slow frame. */
const SLOW_MS = 22;

/** Pixel ratio of a canvas of width by height CSS pixels: the screen's own, unless that goes over the budget. */
export const pixelRatio = (width: number, height: number, device: number, budget: number) =>
  Math.min(device, Math.sqrt(budget / Math.max(width * height, 1)));

/**
 * Watches the frames of one canvas. When every frame of a full second is slow, the budget drops by 20%.
 * It never takes the ratio under 1.
 */
export function createPacer(phone: boolean) {
  let budget = phone ? PIXEL_BUDGET.phone : PIXEL_BUDGET.computer;
  let slowFor = 0;
  return {
    ratio: (width: number, height: number, device: number) =>
      pixelRatio(width, height, device, budget),
    /** Call once per frame with its duration. True when the canvas must be sized again. */
    frame(ms: number, width: number, height: number, device: number): boolean {
      slowFor = ms > SLOW_MS ? slowFor + ms : 0;
      if (slowFor < 1000) return false;
      slowFor = 0;
      const now = pixelRatio(width, height, device, budget);
      if (now <= 1) return false;
      budget = Math.max(budget * 0.8, width * height);
      return true;
    },
  };
}
