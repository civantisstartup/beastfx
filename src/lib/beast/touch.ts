// touch.ts: on a phone the thumb is the torch, and the phone itself is the wrist that holds it.
// Browsers cancel pointer events as soon as a finger starts to scroll. Touch events keep coming, so this listens to them:
// the light stays under the thumb during the whole scroll. Nothing here ever blocks or slows the scroll.

export const touch = {
  /** Position of the thumb in CSS pixels, and when it last moved (performance.now()). */
  x: 0, y: 0, at: -1e9, down: false,
  /** How fast the page is moving, 0 still to 1 thrown. Falls back to 0 by itself. */
  speed: 0,
  /** Tilt of the phone, -1 to 1 on each axis, 0 is the way the visitor naturally holds it. Null until allowed. */
  tilt: null as { x: number; y: number } | null,
};
const clamp = (v: number) => Math.min(Math.max(v, -1), 1);

/** Call once, on the client. Returns a function that removes every listener. */
export function startTouch() {
  const passive = { passive: true } as const;
  const move = (e: TouchEvent) => { const t = e.touches[0]; if (!t) return; touch.x = t.clientX; touch.y = t.clientY; touch.at = performance.now(); touch.down = true; };
  const up = (e: TouchEvent) => { if (!e.touches.length) { touch.down = false; touch.at = performance.now(); } };
  let last = scrollY, when = performance.now(), frame = 0;
  const calm = () => { touch.speed *= 0.9; if (touch.speed < 0.005) { touch.speed = 0; frame = 0; } else frame = requestAnimationFrame(calm); };
  const scroll = () => {
    const now = performance.now(), dt = Math.max(8, now - when), v = Math.min(1, Math.abs(scrollY - last) / dt / 2.5);   // 2.5 px per ms is a strong flick
    last = scrollY; when = now; touch.speed = Math.max(touch.speed, touch.speed + (v - touch.speed) * 0.35); if (!frame) frame = requestAnimationFrame(calm);
  };
  addEventListener("touchstart", move, passive); addEventListener("touchmove", move, passive); addEventListener("touchend", up, passive); addEventListener("touchcancel", up, passive); addEventListener("scroll", scroll, passive);
  return () => { removeEventListener("touchstart", move); removeEventListener("touchmove", move); removeEventListener("touchend", up); removeEventListener("touchcancel", up); removeEventListener("scroll", scroll); removeEventListener("deviceorientation", lean); cancelAnimationFrame(frame); touch.tilt = null; zero = null; };
}

let zero: { x: number; y: number } | null = null;
function lean(e: DeviceOrientationEvent) {
  if (e.gamma === null || e.beta === null) return;
  // Where is "up", seen from the phone? Working from that direction avoids the jump raw angles make when a phone is held upright.
  const R = Math.PI / 180, b = e.beta * R, g = e.gamma * R, a = (screen.orientation?.angle ?? 0) * R;
  const ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b), uz = Math.cos(b) * Math.cos(g);
  const x = -Math.asin(clamp(ux * Math.cos(a) - uy * Math.sin(a))) / R, y = Math.atan2(ux * Math.sin(a) + uy * Math.cos(a), uz) / R;
  if (!zero || Math.abs(y - zero.y) > 90) zero = { x, y };                                                  // first reading, or the phone was turned over
  zero.x += (x - zero.x) * 0.006; zero.y += (y - zero.y) * 0.006;                                            // the rest position follows the hand, slowly
  touch.tilt = { x: clamp((x - zero.x) / 14), y: clamp((y - zero.y) / 14) };
}
/** iPhone asks the visitor, and only accepts the question inside a tap. Call it from the "Sound and motion" button, never on load. */
export async function allowTilt(): Promise<boolean> {
  const E = globalThis.DeviceOrientationEvent as (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> }) | undefined;
  if (!E || !matchMedia("(hover: none)").matches) return false;
  try { if (E.requestPermission && (await E.requestPermission()) !== "granted") return false; } catch { return false; }
  removeEventListener("deviceorientation", lean); addEventListener("deviceorientation", lean); return true;
}
/** One short buzz, on phones that can (Android). An iPhone ignores it, so never let a moment depend on it. */
export const buzz = (pattern: number | number[]) => { try { navigator.vibrate?.(pattern); } catch { /* not available */ } };
