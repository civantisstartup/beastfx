export type Point = [number, number];

/** A line that runs from left to right, up to x. Its last point is the tip. */
export function cutAtX(points: Point[], x: number): Point[] {
  const first = points[0];
  const last = points[points.length - 1];
  const at = Math.min(Math.max(x, first[0]), last[0]);
  const i = Math.max(
    points.findIndex((p) => p[0] >= at),
    1,
  );
  const [a, b] = [points[i - 1], points[i]];
  return [...points.slice(0, i), [at, a[1] + ((b[1] - a[1]) * (at - a[0])) / (b[0] - a[0] || 1)]];
}
