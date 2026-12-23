/** One shared pointer for every eye: the pointer is the torch. */
export const pointer = { x: 0, y: 0, movedAt: -1e9, tapAt: -1e9, touch: false, seen: false };

let bound = false;

export function bindPointer(): void {
  if (bound || typeof window === "undefined") return;
  bound = true;
  const move = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.touch = e.pointerType !== "mouse";
    pointer.seen = true;
    if (!pointer.touch) pointer.movedAt = performance.now();
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener(
    "pointerdown",
    (e) => {
      move(e);
      if (pointer.touch) pointer.tapAt = performance.now();
    },
    { passive: true },
  );
}

/** What one eye looks at and where its light is, in the shader's screen units. */
export type Gaze = { gx: number; gy: number; lx: number; ly: number; ls: number };

export function createGaze() {
  const g: Gaze = { gx: 0, gy: 0, lx: -0.2, ly: 0.12, ls: 0 };
  let tx = 0;
  let ty = 0;
  let nextJump = 0;
  let wasIdle = false;
  const seed = Math.random() * 100;

  /** rect: canvas box in CSS px. cx, cy, unit: the eye in screen units. live: whether the torch is on. */
  function step(now: number, dt: number, rect: DOMRect, cx: number, cy: number, unit: number, live: boolean) {
    const t = now / 1000;
    const asp = rect.width / Math.max(rect.height, 1);
    const px = (pointer.x - rect.left - rect.width / 2) / rect.height;
    const py = (rect.top + rect.height / 2 - pointer.y) / rect.height;
    const tapping = now - pointer.tapAt < 1400;
    const idle = !tapping && (pointer.touch || !pointer.seen || now - pointer.movedAt > 2600);
    let lx: number;
    let ly: number;
    let tau = 0.14;
    if (idle) {
      // the light wanders, the eye makes small sudden jumps
      lx = cx + 0.34 * asp * Math.sin(t * 0.23 + seed);
      ly = cy + 0.2 * Math.sin(t * 0.31 + seed * 1.7) + 0.06;
      if (!wasIdle || now > nextJump) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.25 + Math.random() * 0.75;
        tx = Math.cos(a) * r;
        ty = Math.sin(a) * r * 0.7;
        nextJump = now + 1300 + Math.random() * 2700;
      }
      tau = 0.045;
    } else {
      lx = px;
      ly = py;
      const dx = (px - cx) / unit;
      const dy = (py - cy) / unit;
      const len = Math.hypot(dx, dy);
      const k = len > 1 ? 1 / len : 1;
      tx = dx * k;
      ty = dy * k;
    }
    wasIdle = idle;
    const kg = 1 - Math.exp(-dt / tau);
    g.gx += (tx - g.gx) * kg;
    g.gy += (ty - g.gy) * kg;
    const kl = 1 - Math.exp(-dt / (idle ? 0.9 : 0.07));
    g.lx += (lx - g.lx) * kl;
    g.ly += (ly - g.ly) * kl;
    g.ls += ((live ? 1 : 0) - g.ls) * (1 - Math.exp(-dt / 0.35));
    return g;
  }

  return { g, step };
}
