import type Lenis from "lenis";

let lenis: Lenis | null = null;

export function setLenis(l: Lenis | null): void {
  lenis = l;
}

export const getLenis = (): Lenis | null => lenis;

/** Scrolls to an element: smoothly with Lenis, at once when motion is off. */
export function scrollToId(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 2.4 });
  else el.scrollIntoView();
}
