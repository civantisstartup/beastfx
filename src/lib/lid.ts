/**
 * The Lid: a lens-shaped clip-path, from a flat horizontal line (0) to larger than the element (1).
 * At 1 it returns "none", so nothing stays clipped once a thing is open.
 */
export function lid(t: number, steps = 12): string {
  if (t >= 1) return "none";
  const h = Math.max(t, 0) * 150;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = -40 + (180 * i) / steps;
    const u = (x - 50) / 90;
    const y = h * (1 - u * u);
    top.push(`${x.toFixed(1)}% ${(50 - y).toFixed(2)}%`);
    bottom.unshift(`${x.toFixed(1)}% ${(50 + y).toFixed(2)}%`);
  }
  return `polygon(${top.concat(bottom).join(",")})`;
}

/** Opens an element to t (0 to 1) and widens its letters with it, from 62% to "width". */
export function setLid(el: HTMLElement, t: number, width?: number): void {
  el.style.clipPath = lid(t);
  el.style.visibility = t <= 0 ? "hidden" : "visible";
  if (width !== undefined) el.style.fontStretch = `${(62 + (width - 62) * Math.min(Math.max(t, 0), 1)).toFixed(2)}%`;
}

/** The same lens, opening from a point of the element (in %) until it covers it. Used by the menu. */
export function lidAt(t: number, cx: number, cy: number, steps = 12): string {
  if (t >= 1) return "none";
  const k = Math.max(t, 0);
  const w = 300 * k;
  const h = 130 * k;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = -1 + (2 * i) / steps;
    const y = h * (1 - u * u);
    top.push(`${(cx + u * w).toFixed(1)}% ${(cy - y).toFixed(2)}%`);
    bottom.unshift(`${(cx + u * w).toFixed(1)}% ${(cy + y).toFixed(2)}%`);
  }
  return `polygon(${top.concat(bottom).join(",")})`;
}
