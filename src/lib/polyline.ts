export type Point = [number, number];

export const pathOf = (points: Point[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** A line that runs from left to right, up to x. Its last point is the tip. */
export function cutAtX(points: Point[], x: number): Point[] {
  const first = points[0];
  const last = points[points.length - 1];
  const at = Math.min(Math.max(x, first[0]), last[0]);
  const i = Math.max(points.findIndex((p) => p[0] >= at), 1);
  const [a, b] = [points[i - 1], points[i]];
  return [...points.slice(0, i), [at, a[1] + ((b[1] - a[1]) * (at - a[0])) / (b[0] - a[0] || 1)]];
}

/** Any line, up to a share of its length. Its last point is the tip. */
export function cutAtLength(points: Point[], share: number): Point[] {
  const steps = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = steps.reduce((a, b) => a + b, 0) * Math.min(Math.max(share, 0), 1);
  const out: Point[] = [points[0]];
  for (let i = 0; i < steps.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    if (left >= steps[i]) {
      out.push(b);
      left -= steps[i];
      continue;
    }
    const k = steps[i] ? left / steps[i] : 0;
    out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    break;
  }
  return out;
}
